import { PDFCheckBox, PDFDocument, PDFName, PDFString, PDFHexString, PDFTextField, StandardFonts, rgb, type PDFFont, type PDFImage } from 'pdf-lib'
import type { SignItem, TextItem } from './catalog'
import { sha256 } from './crypto'

export type FormField = { name: string; label: string; kind: 'text' | 'check'; type: 'text' | 'date'; required: boolean; sensitive: boolean; maxLength?: number }

function tooltip(f: PDFTextField | PDFCheckBox) {
  const tu = f.acroField.dict.lookup(PDFName.of('TU'))
  return tu instanceof PDFString || tu instanceof PDFHexString ? tu.decodeText().replace(/:\s*$/, '') : f.getName()
}

/** Opens the document for filling. Locked PDFs (the safety manual) return null and are never altered. */
async function open(data: Uint8Array, item?: SignItem) {
  const pdf = await PDFDocument.load(data, { ignoreEncryption: true })
  if (pdf.isEncrypted) return null
  const form = pdf.getForm()
  for (const [name, b] of Object.entries(item?.boxes ?? {})) {
    const page = pdf.getPage(b.page)
    if (form.getFieldMaybe(name) || !page) continue
    form.createTextField(name).addToPage(page, { x: b.x, y: b.y, width: b.width, height: b.height, borderWidth: 0 })
  }
  return pdf
}

export async function pdfInfo(data: Uint8Array) {
  const pdf = await PDFDocument.load(data, { ignoreEncryption: true })
  return { pages: pdf.getPageCount() }
}

export async function formFields(data: Uint8Array, item: SignItem): Promise<FormField[]> {
  const pdf = await open(data, item)
  if (!pdf) return []
  const auto = new Set(Object.values(item.auto ?? {}).flat())
  const grouped = new Set((item.chooseOne ?? []).flatMap((g) => g.fields))
  return pdf
    .getForm()
    .getFields()
    .flatMap((f): FormField[] => {
      if (!(f instanceof PDFTextField || f instanceof PDFCheckBox)) return []
      const name = f.getName()
      const o = item.fields?.[name] ?? {}
      if (auto.has(name) || o.hidden || o.preset) return []
      if (item.show && !item.show.some((p) => name.startsWith(p))) return []
      const kind = f instanceof PDFCheckBox ? 'check' : 'text'
      return [
        {
          name,
          kind,
          label: o.label ?? tooltip(f),
          type: o.type ?? 'text',
          // Every "confirm" statement on an acknowledgment has to be checked.
          required: o.required ?? (kind === 'check' && !grouped.has(name) && name.startsWith('confirm_')),
          sensitive: !!o.sensitive,
          maxLength: f instanceof PDFTextField ? f.getMaxLength() : undefined,
        },
      ]
    })
}

export type SignValues = Record<string, string | boolean>

export function validate(fields: FormField[], item: SignItem, values: SignValues) {
  for (const f of fields) {
    const v = values[f.name]
    if (f.required && (f.kind === 'check' ? v !== true : !String(v ?? '').trim()))
      return f.kind === 'check' ? `Please check: ${f.label}` : `${f.label} is required.`
    if (typeof v === 'string' && v.length > (f.maxLength ?? 300)) return `${f.label} is too long.`
  }
  for (const g of item.chooseOne ?? []) {
    const n = g.fields.filter((k) => values[k] === true).length
    if (n > 1 || (n === 0 && !g.optional)) return `Choose one: ${g.label}`
  }
  const digits = (k: string) => String(values[k] ?? '').replace(/\D/g, '')
  if ('ssn' in values && digits('ssn').length !== 9) return 'Social Security number must be 9 digits.'
  for (const [k, o] of Object.entries(item.fields ?? {}))
    if (o.format === 'ssn' && String(values[k] ?? '').trim() && digits(k).length !== 9) return `${o.label ?? 'Social Security number'} must be 9 digits.`
  for (const k of ['dd1_routing', 'dd2_routing'])
    if (String(values[k] ?? '').trim() && !validRouting(digits(k))) return 'That routing number is not valid. Check the 9 digits on your check.'
  return null
}

// ABA checksum: catches most typing mistakes before payroll does.
function validRouting(d: string) {
  if (d.length !== 9) return false
  const s = [...d].reduce((n, c, i) => n + Number(c) * [3, 7, 1][i % 3], 0)
  return s > 0 && s % 10 === 0
}

export type Evidence = {
  name: string
  email: string
  position: string | null
  project: string | null
  signedAt: Date
  ip: string | null
  userAgent: string | null
  title: string
  statement: string
  docSha256: string
  docVersion: string
  deck?: { title: string; pages: number; sha256: string } | null
  quiz?: { correct: number; total: number } | null
  /** PNG of the drawn signature, if the signer drew one. */
  drawn?: Uint8Array | null
}

function wrapText(text: string, size: number, font: PDFFont, width: number) {
  const lines: string[] = []
  let line = ''
  for (let w of clean(text).split(' ')) {
    while (font.widthOfTextAtSize(w, size) > width) {
      let n = w.length
      while (font.widthOfTextAtSize(w.slice(0, n), size) > width) n--
      if (line) lines.push(line)
      line = ''
      lines.push(w.slice(0, n))
      w = w.slice(n)
    }
    const next = line ? `${line} ${w}` : w
    if (font.widthOfTextAtSize(next, size) > width) {
      lines.push(line)
      line = w
    } else line = next
  }
  return [...lines, line]
}

const clean = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '?')

export async function signPdf(data: Uint8Array, item: SignItem, fields: FormField[], values: SignValues, ev: Evidence) {
  const source = await open(data, item)
  const pdf = source ?? (await PDFDocument.create())
  const body = await pdf.embedFont(StandardFonts.Helvetica)
  const day = ev.signedAt.toLocaleDateString('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' })

  const drawn = ev.drawn ? await pdf.embedPng(ev.drawn) : null
  if (source) {
    const form = source.getForm()
    const put = (name: string, v: string) => {
      const f = form.getFieldMaybe(name)
      if (!(f instanceof PDFTextField)) return
      for (const w of f.acroField.getWidgets()) w.getOrCreateBorderStyle().setWidth(0)
      f.setText(clean(v))
    }
    const tick = (name: string) => {
      const box = form.getCheckBox(name)
      box.check()
      // The forms' own check mark needs a font some viewers lack, so draw it instead.
      box.defaultUpdateAppearances()
    }
    for (const f of fields) {
      const v = values[f.name]
      if (f.kind === 'check') {
        if (v === true) tick(f.name)
      } else if (v) put(f.name, String(v))
    }
    for (const [k, o] of Object.entries(item.fields ?? {})) if (o.preset) tick(k)
    const a = item.auto ?? {}
    a.name?.forEach((n) => put(n, ev.name))
    // Flattening paints each box's white background, so the drawing has to go on afterwards.
    const boxes = drawn ? (a.signature ?? []).flatMap((n) => signatureBoxes(source, n)) : []
    if (!drawn) a.signature?.forEach((n) => put(n, ev.name))
    a.date?.forEach((n) => put(n, day))
    a.project?.forEach((n) => put(n, ev.project ?? ''))
    a.position?.forEach((n) => put(n, ev.position ?? ''))
    form.updateFieldAppearances(body)
    form.flatten()
    if (drawn) boxes.forEach((b) => stamp(b, drawn))
  }

  await certificate(pdf, ev, source ? 'form' : 'locked', drawn)
  return pdf.save()
}

function signatureBoxes(pdf: PDFDocument, field: string) {
  const f = pdf.getForm().getFieldMaybe(field)
  if (!(f instanceof PDFTextField)) throw new Error(`Signature box ${field} is missing`)
  return f.acroField.getWidgets().map((w) => {
    const ref = pdf.context.getObjectRef(w.dict)
    const page = pdf.getPages().find((p) => ref && p.node.Annots()?.asArray().includes(ref))
    if (!page) throw new Error(`Signature box ${field} has no page`)
    return { page, ...w.getRectangle() }
  })
}

/** Fits the drawn signature on the signature line. It may rise slightly above the box, as ink does. */
function stamp(b: ReturnType<typeof signatureBoxes>[number], image: PDFImage) {
  const k = Math.min((b.width - 10) / image.width, (b.height * 1.2) / image.height)
  b.page.drawImage(image, { x: b.x + 5, y: b.y + 1, width: image.width * k, height: image.height * k })
}

export const textHash = (i: TextItem) => sha256(JSON.stringify([i.key, i.version, i.title, i.body, i.modules ?? null, i.quiz ?? null, i.statement]))

const NAVY = rgb(0.043, 0.122, 0.294)
const INK = rgb(0.1, 0.12, 0.18)

/** Prints an agreement or course as a PDF, followed by the signature record. */
export async function signText(item: TextItem, ev: Evidence) {
  const pdf = await PDFDocument.create()
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  let page = pdf.addPage([612, 792])
  let y = 738
  const write = (text: string, size: number, font: PDFFont, color = INK, indent = 0, after = 8) => {
    for (const l of wrapText(text, size, font, 504 - indent)) {
      if (y < 64) {
        page = pdf.addPage([612, 792])
        y = 738
      }
      page.drawText(l, { x: 54 + indent, y, size, font, color })
      y -= size * 1.45
    }
    y -= after
  }
  write('CONTROLLED RISK SERVICES LLC', 10, bold, rgb(0.6, 0.45, 0.15))
  write(item.title, 20, bold, NAVY)
  write(`Version ${item.version}`, 9.5, regular, INK, 0, 14)
  item.body.forEach((p) => write(p, 11, regular))
  for (const m of item.modules ?? []) {
    y -= 6
    write(m.title, 13, bold, NAVY)
    m.points.forEach((p) => write(`-  ${p}`, 11, regular, INK, 10, 5))
  }
  await certificate(pdf, ev, 'text', ev.drawn ? await pdf.embedPng(ev.drawn) : null)
  return pdf.save()
}

async function certificate(pdf: PDFDocument, ev: Evidence, kind: 'form' | 'locked' | 'text', drawn: PDFImage | null) {
  const [regular, bold, script] = await Promise.all([
    pdf.embedFont(StandardFonts.Helvetica),
    pdf.embedFont(StandardFonts.HelveticaBold),
    pdf.embedFont(StandardFonts.TimesRomanItalic),
  ])
  const page = pdf.addPage([612, 792])
  const navy = rgb(0.043, 0.122, 0.294)
  const ink = rgb(0.1, 0.12, 0.18)
  const gold = rgb(0.83, 0.66, 0.33)
  let y = 730
  const wrap = (text: string, size: number, width: number) => wrapText(text, size, regular, width)
  page.drawText('CONTROLLED RISK SERVICES LLC', { x: 54, y, size: 10, font: bold, color: gold })
  page.drawText('Electronic signature record', { x: 54, y: (y -= 26), size: 20, font: bold, color: navy })
  page.drawLine({ start: { x: 54, y: (y -= 14) }, end: { x: 558, y }, thickness: 1.5, color: gold })
  y -= 24
  for (const l of wrap(ev.statement, 11, 504)) {
    page.drawText(l, { x: 54, y, size: 11, font: regular, color: ink })
    y -= 16
  }
  if (drawn) {
    const k = Math.min(250 / drawn.width, 70 / drawn.height)
    y -= drawn.height * k + 4
    page.drawImage(drawn, { x: 60, y, width: drawn.width * k, height: drawn.height * k })
  } else {
    y -= 26
    page.drawText(clean(ev.name), { x: 60, y, size: 26, font: script, color: navy })
  }
  page.drawLine({ start: { x: 54, y: (y -= 8) }, end: { x: 330, y }, thickness: 0.75, color: ink })
  page.drawText(clean(`Signed electronically by ${ev.name}`), { x: 54, y: (y -= 13), size: 9, font: regular, color: ink })
  y -= 28
  const rows: [string, string][] = [
    ['Document', ev.title],
    ['Signer', `${ev.name} (${ev.email})`],
    ...(ev.position ? ([['Position', ev.position]] as [string, string][]) : []),
    ...(ev.project ? ([['Project', ev.project]] as [string, string][]) : []),
    ['Date and time', `${ev.signedAt.toLocaleString('en-US', { timeZone: 'America/Chicago', dateStyle: 'long', timeStyle: 'long' })} (${ev.signedAt.toISOString()})`],
    ['IP address', ev.ip ?? 'Not available'],
    ['Device', ev.userAgent ?? 'Not available'],
    ['Document version', ev.docVersion],
    ['Document SHA-256', ev.docSha256],
    ...(ev.quiz ? ([['Knowledge check', `${ev.quiz.correct} of ${ev.quiz.total} correct`]] as [string, string][]) : []),
    ...(ev.deck ? ([['Training completed', `${ev.deck.title}: all ${ev.deck.pages} slides viewed`], ['Training SHA-256', ev.deck.sha256]] as [string, string][]) : []),
  ]
  for (const [k, v] of rows) {
    page.drawText(k, { x: 54, y, size: 9.5, font: bold, color: navy })
    for (const l of wrap(v, 9.5, 370)) {
      page.drawText(l, { x: 188, y, size: 9.5, font: regular, color: ink })
      y -= 13
    }
    y -= 6
  }
  const note = kind === 'text'
    ? 'This page is part of the signed document. The SHA-256 value above identifies the exact text the signer was shown.'
    : kind === 'locked'
    ? 'The signed document is a locked, controlled CRS document and is kept separately. The SHA-256 value above identifies the exact file the signer read.'
    : 'This page is part of the signed document. The SHA-256 value above identifies the exact blank form the signer was shown.'
  y -= 8
  for (const l of wrap(`${note} The signer agreed to use electronic records and signatures before signing.`, 9, 504)) {
    page.drawText(l, { x: 54, y, size: 9, font: regular, color: ink })
    y -= 12
  }
  page.drawText('Controlled Risk Services LLC | controlledriskservices.com | Protecting People. Powering Projects.', { x: 54, y: 40, size: 8, font: regular, color: navy })
}

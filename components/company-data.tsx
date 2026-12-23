import { Building2, Landmark, Server, Cpu, Factory } from "lucide-react"

export const identifiers = [
  { label: "Legal Name", value: "Controlled Risk Services LLC" },
  { label: "UEI", value: "W55CVML19VE1", mono: true },
  { label: "CAGE Code", value: "272H1", mono: true },
  { label: "SAM.gov", value: "Active" },
  { label: "Business Size", value: "Small Business" },
  { label: "Established", value: "Texas LLC, 2023" },
]

export const naicsCodes = [
  { code: "541690", title: "Other Scientific & Technical Consulting", primary: true },
  { code: "541611", title: "Management Consulting" },
  { code: "541618", title: "Other Management Consulting" },
  { code: "541620", title: "Environmental Consulting" },
  { code: "541990", title: "Other Professional, Scientific & Technical Services" },
  { code: "561320", title: "Temporary Help Services" },
  { code: "236220", title: "Commercial & Institutional Building Construction" },
]

export const pscCodes = [
  { code: "R408", title: "Program Management/Support" },
  { code: "R499", title: "Other Professional Services" },
]

const markets = [
  { icon: Landmark, label: "Federal and military facilities" },
  { icon: Server, label: "Mission-critical and air-gapped data centers" },
  { icon: Cpu, label: "Semiconductor facilities" },
  { icon: Building2, label: "Commercial and large-scale construction" },
  { icon: Factory, label: "Civil infrastructure, industrial, and energy" },
]

function CodeRow({ code, title, primary }: { code: string; title: string; primary?: boolean }) {
  return (
    <li className="flex items-baseline gap-4 py-3 border-b border-border last:border-b-0">
      <span className="font-mono text-sm text-accent shrink-0 w-16">{code}</span>
      <span className="text-foreground leading-relaxed">
        {title}
        {primary && (
          <span className="ml-2 align-middle text-xs font-medium uppercase tracking-wider text-accent border border-accent/40 rounded px-1.5 py-0.5">
            Primary
          </span>
        )}
      </span>
    </li>
  )
}

export function CompanyData() {
  return (
    <section id="company-data" className="py-24 bg-secondary" aria-labelledby="company-data-heading">
      <div className="container mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-accent font-medium mb-4 tracking-wide">COMPANY DATA</p>
          <h2 id="company-data-heading" className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6 text-balance">
            Contracting Information
          </h2>
          <p className="text-muted-foreground leading-relaxed text-pretty">
            Registration details, classification codes, and markets for contracting officers, owners, and prime contractors.
          </p>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-6 gap-px bg-border rounded-xl overflow-hidden border border-border mb-12">
          {identifiers.map((item) => (
            <div key={item.label} className="bg-card p-5 flex flex-col gap-2">
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">{item.label}</dt>
              <dd className={`text-foreground font-semibold ${item.mono ? "font-mono tracking-wide" : ""}`}>
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6 md:p-8">
            <h3 className="text-lg font-semibold text-foreground mb-2">NAICS Codes</h3>
            <ul>
              {naicsCodes.map((item) => (
                <CodeRow key={item.code} {...item} />
              ))}
            </ul>

            <h3 className="text-lg font-semibold text-foreground mt-8 mb-2">PSC Codes</h3>
            <ul>
              {pscCodes.map((item) => (
                <CodeRow key={item.code} {...item} />
              ))}
            </ul>
          </div>

          <div className="bg-card rounded-xl border border-border p-6 md:p-8">
            <h3 className="text-lg font-semibold text-foreground mb-6">Markets Served</h3>
            <ul className="flex flex-col gap-5">
              {markets.map((market) => (
                <li key={market.label} className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <market.icon className="w-5 h-5 text-accent" aria-hidden="true" />
                  </span>
                  <span className="text-foreground leading-relaxed pt-1.5">{market.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

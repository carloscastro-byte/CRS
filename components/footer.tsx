import Image from "next/image"
import Link from "next/link"
import { Phone, Mail, MapPin, ArrowUpRight, Star } from "lucide-react"
import { identifiers, naicsCodes, pscCodes } from "@/components/company-data"
import { SHOW_TEAM } from "@/lib/team-data"

const footerLinks = {
  navigation: [
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
    ...(SHOW_TEAM ? [{ name: "Team", href: "/team" }] : []),
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Employee Portal", href: "/onboarding" },
  ],
  services: [
    { name: "Safety Consultant SME", href: "/services" },
    { name: "Safety Manager", href: "/services" },
    { name: "Industrial Hygiene", href: "/services" },
    { name: "Field Safety Professional", href: "/services" },
    { name: "Bilingual Safety Services", href: "/services" },
  ],
}

export function Footer() {
  return (
    <footer className="bg-[#081020] border-t border-[#1e3a5f]">
      {/* Patriotic stripe accent */}
      <div className="h-1 bg-gradient-to-r from-[#c41e3a] via-[#f0f4f8] to-[#3b82f6]" />
      
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 mb-6">
              <Image
                src="/crs-seal-logo.png"
                alt="Controlled Risk Services LLC seal"
                width={52}
                height={52}
                className="h-12 w-12 object-contain"
              />
              <div>
                <span className="text-2xl font-bold text-metallic tracking-wider">CRS</span>
                <p className="text-[8px] text-[#d4a955] tracking-[0.2em]">CONTROLLED RISK SERVICES</p>
              </div>
            </Link>
            <p className="text-sm text-[#8ba3c7] mb-4 leading-relaxed">
              EHS, risk management, and construction management. Independent safety oversight for owners, general contractors, and trade partners. Protecting People. Powering Projects.
            </p>
            <p className="text-xs text-[#d4a955] font-semibold tracking-wider mb-6">
              INTEGRITY. PROTECTION. EXCELLENCE.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-[#d4a955] mb-6 tracking-widest flex items-center gap-2">
              <Star className="w-3 h-3 fill-[#d4a955] text-[#d4a955]" />
              NAVIGATION
            </h3>
            <ul className="space-y-3">
              {footerLinks.navigation.map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href} 
                    className="text-sm text-[#8ba3c7] hover:text-[#f0f4f8] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs font-semibold text-[#d4a955] mb-6 tracking-widest flex items-center gap-2">
              <Star className="w-3 h-3 fill-[#d4a955] text-[#d4a955]" />
              SERVICES
            </h3>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href} 
                    className="text-sm text-[#8ba3c7] hover:text-[#f0f4f8] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold text-[#d4a955] mb-6 tracking-widest flex items-center gap-2">
              <Star className="w-3 h-3 fill-[#d4a955] text-[#d4a955]" />
              CONTACT
            </h3>
            <ul className="space-y-4">
              <li>
                <a 
                  href="tel:346-436-3004" 
                  className="flex items-center gap-3 text-sm text-[#8ba3c7] hover:text-[#f0f4f8] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#c41e3a]" />
                  346-436-3004
                </a>
              </li>
              <li>
                <a 
                  href="mailto:carlos.castro@controlledriskservices.com" 
                  className="flex items-start gap-3 text-sm text-[#8ba3c7] hover:text-[#f0f4f8] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#c41e3a] shrink-0 mt-0.5" />
                  <span className="break-all">carlos.castro@controlledriskservices.com</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-[#8ba3c7]">
                <MapPin className="w-4 h-4 text-[#c41e3a] shrink-0 mt-0.5" />
                <div>
                  <p>17350 TX-249</p>
                  <p>Houston, TX 77064</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Company Data */}
      <div className="border-t border-[#1e3a5f]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xs font-semibold text-[#d4a955] tracking-widest flex items-center gap-2">
              <Star className="w-3 h-3 fill-[#d4a955] text-[#d4a955]" />
              COMPANY DATA
            </h3>
            <Link
              href="/about#company-data"
              className="group inline-flex items-center gap-1 text-xs text-[#8ba3c7] hover:text-[#f0f4f8] transition-colors tracking-wider"
            >
              FULL DETAILS
              <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
          <dl className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-4">
            {identifiers.map((item) => (
              <div key={item.label} className="flex flex-col gap-1">
                <dt className="text-[10px] text-[#8ba3c7] tracking-widest uppercase">{item.label}</dt>
                <dd className={`text-sm text-[#f0f4f8] ${item.mono ? "font-mono" : ""}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-2 text-xs text-[#8ba3c7] leading-relaxed">
            <p>
              <span className="text-[#d4a955] tracking-widest mr-2">NAICS</span>
              {naicsCodes.map((n, i) => (
                <span key={n.code}>
                  <span className="font-mono text-[#f0f4f8]">{n.code}</span>
                  {n.primary ? " (Primary)" : ""}
                  {i < naicsCodes.length - 1 ? " • " : ""}
                </span>
              ))}
            </p>
            <p>
              <span className="text-[#d4a955] tracking-widest mr-2">PSC</span>
              {pscCodes.map((p, i) => (
                <span key={p.code}>
                  <span className="font-mono text-[#f0f4f8]">{p.code}</span> {p.title}
                  {i < pscCodes.length - 1 ? " • " : ""}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#1e3a5f]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-[#d4a955] text-[#d4a955]" />
                ))}
              </div>
              <p className="text-xs text-[#8ba3c7] tracking-wider">
                © {new Date().getFullYear()} CONTROLLED RISK SERVICES LLC • AMERICAN OWNED & OPERATED
              </p>
            </div>
            <div className="flex items-center gap-6">
              <Link 
                href="/contact"
                className="group inline-flex items-center gap-2 px-4 py-2 bg-[#c41e3a] text-white text-xs font-semibold tracking-wider hover:bg-[#a01830] transition-colors"
              >
                GET IN TOUCH
                <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

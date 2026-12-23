"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { 
  Shield, 
  Users, 
  ClipboardCheck, 
  HardHat, 
  ArrowRight,
  FlaskConical,
  GraduationCap,
  FileSearch,
  AlertTriangle,
  CheckCircle2,
  Languages,
  Brain,
  Scale,
  FileText,
  QrCode,
  Flame,
  Building2,
  Award
} from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const coreCompetencies = [
  {
    icon: Shield,
    text: "Safety governance and owner's-representative EHS oversight across multiple contractors, with documented non-conformance tracking and closeout",
  },
  {
    icon: HardHat,
    text: "Field safety professionals and Site Safety and Health Officers (SSHO) working to OSHA, NFPA, USACE EM 385-1-1, client, and site requirements",
  },
  {
    icon: FileSearch,
    text: "Safety program assessments, audits, and incident investigations, including root-cause analysis and corrective-action plans",
  },
  {
    icon: Building2,
    text: "Construction management and owner's representative services, including project controls, cost management, and scheduling",
  },
  {
    icon: ClipboardCheck,
    text: "Quality assurance documentation and construction quality management support",
  },
  {
    icon: Flame,
    text: "Fire marshals, fire watch, confined-space attendants, and heavy-equipment spotters",
  },
  {
    icon: GraduationCap,
    text: "Regulatory compliance support and safety training delivery",
  },
]

const oshaTraining = ["OSHA 30", "OSHA 510", "OSHA 500"]
const bcspCertifications = ["CHST", "STSC", "ASP", "CSP", "SMP", "SMS"]

const mainServices = [
  {
    icon: Shield,
    title: "Safety Consultant SME",
    description: "We pride ourselves on having top subject matter experts (SMEs) dedicated to ensuring your project runs safely and smoothly. Our team identifies hazards without disrupting your workflow, allowing work to continue efficiently, only pausing for critical risks.",
    features: [
      "Hazard identification and assessment",
      "Safety program development",
      "Regulatory compliance consulting",
      "On-site safety monitoring",
    ],
  },
  {
    icon: HardHat,
    title: "Safety Manager",
    description: "Our Safety Managers lead your project's entire safety program, from planning through closeout. They coordinate with project leadership and subcontractors to keep every crew aligned on one standard of safety.",
    features: [
      "Site-wide safety program leadership",
      "Subcontractor safety coordination",
      "Safety metrics and reporting",
      "Regulatory and client compliance oversight",
    ],
  },
  {
    icon: Users,
    title: "Field Safety Professional",
    description: "Our field safety professionals and Site Safety and Health Officers (SSHO) provide real-time monitoring and immediate response to safety concerns on your job site, working to OSHA, NFPA, USACE EM 385-1-1, client, and site requirements.",
    features: [
      "Site Safety and Health Officers (SSHO)",
      "Daily safety inspections",
      "Safety meeting facilitation",
      "Incident response coordination",
      "Worker safety training",
    ],
  },
  {
    icon: FlaskConical,
    title: "Industrial Hygiene",
    description: "We identify, measure, and control workplace exposures that put long-term worker health at risk. Our industrial hygiene services help you meet exposure limits and protect your crews from hazards they can't always see.",
    features: [
      "Air quality and exposure monitoring",
      "Silica, noise, and chemical assessments",
      "Respiratory protection programs",
      "Exposure control recommendations",
    ],
  },
  {
    icon: Languages,
    title: "Bilingual Safety Services",
    description: "We offer bilingual safety services and safety professionals for projects with diverse work crews nationwide. Clear communication is part of a safe jobsite, so our bilingual professionals make sure every worker understands the hazards, the controls, and the plan for the day.",
    features: [
      "Bilingual safety professionals on site",
      "Safety orientations and toolbox talks in workers' language",
      "Clear field communication and safety coordination",
      "Multilingual support for diverse work crews",
    ],
  },
]

const additionalServices = [
  {
    icon: Brain,
    title: "Behavior-Based Safety",
    description: "We apply behavioral science to spot the at-risk habits behind incidents, then use coaching and positive feedback loops to build safe behavior that sticks.",
  },
  {
    icon: AlertTriangle,
    title: "Incident Investigation & Root Cause Analysis",
    description: "Evidence collection, witness interviews, and data analysis to find the true root cause of injuries and near-misses, with corrective actions that fix the system, not just the symptom.",
  },
  {
    icon: Scale,
    title: "Regulatory Compliance Support",
    description: "Compliance reviews, documentation checks, and corrective action plans to help you meet OSHA, MSHA, and local safety standards.",
  },
  {
    icon: FileSearch,
    title: "Site Safety Assessments",
    description: "In-depth job site evaluations that identify hazards, test your safety controls, and deliver clear reports with prioritized recommendations.",
  },
  {
    icon: FileText,
    title: "Safety Program Development",
    description: "Custom safety policies and procedures built around your operations, rolled out through training and regular program reviews.",
  },
  {
    icon: GraduationCap,
    title: "OSHA & Safety Training",
    description: "OSHA 10 and 30-hour courses plus hands-on, job-specific training built on adult learning principles so crews retain and apply what they learn.",
  },
  {
    icon: QrCode,
    title: "Training Record Management",
    description: "A mobile-friendly platform to organize training records by company or project, track certificates, get expiration alerts, and verify credentials in the field by QR code.",
  },
  {
    icon: ClipboardCheck,
    title: "Site Safety Plans",
    description: "Site-specific safety plans built around your project's scope, hazards, and client and regulatory requirements.",
  },
]

const specialties = [
  "Fire Marshal Services",
  "Fire Watch Personnel",
  "Flaggers & Heavy-Equipment Spotters",
  "Confined Space Attendants",
  "Safety Auditors",
  "Electrical Engineers",
  "Project Schedulers",
  "General Laborers",
]

export default function ServicesPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero Section */}
        <section className="relative py-24 bg-primary">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl"
            >
              <p className="text-accent font-medium mb-4 tracking-wide">OUR SERVICES</p>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary-foreground mb-6">
                Comprehensive Safety<br />
                <span className="text-accent">Solutions for Every Project</span>
              </h1>
              <p className="text-lg text-primary-foreground/90 leading-relaxed">
                From safety consulting and training to on-site safety leadership, we deliver customized solutions that protect your team and keep your projects on track.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Core Competencies */}
        <section className="py-24 bg-secondary">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl mb-12"
            >
              <p className="text-accent font-medium mb-4 tracking-wide">CORE COMPETENCIES</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground text-balance">
                What CRS Brings to Every Project
              </h2>
            </motion.div>

            <ul className="grid md:grid-cols-2 gap-4 mb-12">
              {coreCompetencies.map((item, index) => (
                <motion.li
                  key={item.text}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-4 rounded-xl bg-card p-5"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-accent" aria-hidden="true" />
                  </div>
                  <span className="text-foreground leading-relaxed">{item.text}</span>
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-accent/30 bg-card p-8 flex flex-col lg:flex-row gap-8"
            >
              <div className="flex items-start gap-4 lg:w-1/2">
                <Award className="w-8 h-8 text-accent shrink-0" aria-hidden="true" />
                <div className="flex flex-col gap-3">
                  <h3 className="text-xl font-serif font-bold text-foreground">Credentialed Safety Personnel</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    All CRS safety personnel hold OSHA 30, OSHA 510, or OSHA 500 training, along with Board of Certified Safety Professionals (BCSP) certifications. Credentials are matched to each project&apos;s requirements and submitted for client approval before mobilization.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-6 lg:w-1/2">
                <div className="flex flex-col gap-3">
                  <p className="text-sm font-medium tracking-wide text-accent">OSHA TRAINING</p>
                  <div className="flex flex-wrap gap-2">
                    {oshaTraining.map((item) => (
                      <span key={item} className="rounded-md bg-primary px-3 py-1.5 font-mono text-sm text-primary-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <p className="text-sm font-medium tracking-wide text-accent">BCSP CERTIFICATIONS</p>
                  <div className="flex flex-wrap gap-2">
                    {bcspCertifications.map((item) => (
                      <span key={item} className="rounded-md bg-primary px-3 py-1.5 font-mono text-sm text-primary-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Main Services */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <p className="text-accent font-medium mb-4 tracking-wide">CORE SERVICES</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                Expert Services for Your Success
              </h2>
              <p className="text-muted-foreground">
                Our core service offerings are designed to provide comprehensive coverage for all aspects of your project&apos;s safety and management needs.
              </p>
            </motion.div>

            <div className="space-y-16">
              {mainServices.map((service, index) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`grid lg:grid-cols-2 gap-12 items-center ${
                    index % 2 === 1 ? "lg:flex-row-reverse" : ""
                  }`}
                >
                  <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                    <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-6">
                      <service.icon className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-4">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      {service.description}
                    </p>
                    <ul className="space-y-3 mb-8">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                          <span className="text-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
                      <Link href="/contact">
                        Request This Service
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                  <div className={`relative aspect-[4/3] rounded-2xl overflow-hidden bg-secondary ${index % 2 === 1 ? "lg:order-1" : ""}`}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <service.icon className="w-32 h-32 text-accent/20" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Additional Services */}
        <section className="py-24 bg-secondary">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <p className="text-accent font-medium mb-4 tracking-wide">ADDITIONAL SERVICES</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                Specialized Support
              </h2>
              <p className="text-muted-foreground">
                Beyond our core offerings, we provide specialized services to address specific safety and operational needs.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {additionalServices.map((service, index) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow bg-card border-0">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                        <service.icon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-3">{service.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{service.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Specialties */}
        <section className="py-24 bg-primary text-primary-foreground">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <p className="text-accent font-medium mb-4 tracking-wide">STAFFING SOLUTIONS</p>
                <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                  Professional Safety Staffing
                </h2>
                <p className="text-primary-foreground/80 mb-6 leading-relaxed">
                  We provide qualified professionals for every role on your job site. Our team members are fully certified, experienced, and committed to maintaining the highest safety standards.
                </p>
                <p className="text-primary-foreground/80 mb-8 leading-relaxed">
                  Our flexible workforce solutions scale with you: augmented staffing covers short-term projects and fluctuating workloads, while our direct-hire program helps you bring top safety talent onto your team full time.
                </p>
                <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/contact">
                    Discuss Staffing Needs
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="grid grid-cols-2 gap-4">
                  {specialties.map((specialty, index) => (
                    <div key={specialty} className="flex items-center gap-3 bg-primary-foreground/10 rounded-lg p-4">
                      <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                      <span className="text-sm">{specialty}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto text-center"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                Let&apos;s Discuss Your Project
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Every project is unique. Contact us to discuss your specific needs and how CRS can deliver tailored solutions for your success.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/contact">
                    Get a Free Consultation
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  <a href="tel:346-436-3004">Call 346-436-3004</a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { SHOW_TEAM } from "@/lib/team-data"

export const metadata: Metadata = SHOW_TEAM ? {} : { robots: { index: false, follow: false } }

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_TEAM) redirect("/")
  return children
}

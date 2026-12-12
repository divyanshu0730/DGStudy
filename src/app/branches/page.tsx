
import Link from "next/link";
import type { Metadata } from "next";
import { publicSupabase } from "@/lib/supabase/public";
import Breadcrumbs from "@/components/Breadcrumbs";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Branches",
  description:
    "Browse all Diploma/Polytechnic branches on DGStudy — semester-wise subjects and chapter-wise notes.",
  alternates: { canonical: "https://dgstudy.in/branches" },
};

const branchIcons: Record<string, string> = {
  "civil-engineering": "🏗️",
  "computer-science-engineering": "💻",
  "electronics-communication-engineering": "🔌",
  "electrical-engineering": "⚡",
  "mechanical-engineering": "⚙️",
  "mining-engineering": "⛏️",
  "automobile-engineering": "🚗",
  "metallurgical-engineering": "🔩",
};

export default async function BranchesPage() {
  const { data: branches } = await publicSupabase
    .from("branches")
    .select("id, name, slug, description")
    .order("order_index");

  const branchCount = branches?.length ?? 0;

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Branches" }]}
        />

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Choose Your Branch
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          All {branchCount} branches, 6 semesters each.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(branches || []).map((b) => (
            <Link key={b.id} href={`/branches/${b.slug}`} className="card p-4">
              <div className="text-2xl">
                {branchIcons[b.slug] || "🎓"}
              </div>

              <div className="mt-2 text-sm font-semibold text-slate-900">
                {b.name}
              </div>

              {b.description && (
                <div className="mt-1 text-xs text-slate-500">
                  {b.description}
                </div>
              )}
            </Link>
          ))}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

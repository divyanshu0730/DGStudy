
import Link from "next/link";
import type { Metadata } from "next";
import { publicSupabase } from "@/lib/supabase/public";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "https://dgstudy.in/" },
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

export default async function HomePage() {
  const { data: branches } = await publicSupabase
    .from("branches")
    .select("id, name, slug, description")
    .order("order_index");

  const branchCount = branches?.length ?? 0;

  return (
    <>
      <SiteHeader />

      <main>
        <section className="mx-auto max-w-5xl px-4 pb-8 pt-10 text-center sm:pt-16">
          <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
            JUT Polytechnic Notes PDF
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Find JUT Diploma and Polytechnic notes PDF organized
            branch-wise, semester-wise and chapter-wise. Explore
            syllabus-based study materials for Jharkhand University
            of Technology students and prepare for your semester
            examinations with DGStudy.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/branches" className="btn-primary w-full sm:w-auto">
              Explore Branches
            </Link>

            <Link href="/search" className="btn-secondary w-full sm:w-auto">
              Search Notes
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-8">
          <h2 className="text-xl font-bold text-slate-900">
            JUT Diploma & Polytechnic Branches
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Explore available study materials across {branchCount} Diploma and
            Polytechnic branches and 6 semesters. Notes are organized
            by branch, semester, subject and chapter.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(branches || []).slice(0, 12).map((b) => (
              <Link
                key={b.id}
                href={`/branches/${b.slug}`}
                className="card p-4"
              >
                <div className="text-2xl">
                  {branchIcons[b.slug] || "🎓"}
                </div>

                <div className="mt-2 text-sm font-semibold text-slate-900">
                  {b.name}
                </div>
              </Link>
            ))}
          </div>

          {branches && branches.length > 12 && (
            <div className="mt-4 text-center">
              <Link
                href="/branches"
                className="text-sm font-semibold text-brand-700"
              >
                View all branches →
              </Link>
            </div>
          )}
        </section>

        <section className="bg-white py-8">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              Find JUT Notes by Branch, Semester and Chapter
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Follow these simple steps to find your available study materials.
            </p>

            <div className="mt-5 flex flex-col items-center gap-2 text-sm font-medium text-slate-700">
              {[
                "Choose Branch",
                "Choose Semester",
                "Choose Subject",
                "Choose Chapter",
                "Read or Download Notes PDF",
              ].map((step, i, arr) => (
                <div
                  key={step}
                  className="flex w-full max-w-xs flex-col items-center"
                >
                  <div className="card w-full py-2.5">{step}</div>
                  {i < arr.length - 1 && (
                    <div className="my-1 text-slate-300">↓</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-8">
          <h2 className="text-xl font-bold text-slate-900">
            Why Choose DGStudy for JUT Polytechnic Notes?
          </h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["📚", "Branch-wise and semester-wise study materials"],
              ["📄", "Chapter-wise notes PDFs for focused learning"],
              ["📱", "Mobile-friendly study platform"],
              ["👁️", "Easy in-app PDF viewing"],
              ["⬇️", "Download available notes PDFs"],
              ["✅", "Optional account for progress and bookmarks"],
            ].map(([icon, text]) => (
              <div key={text} className="card p-4">
                <div className="text-xl">{icon}</div>
                <div className="mt-2 text-sm font-medium text-slate-800">
                  {text}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-brand-50 py-10">
          <div className="mx-auto max-w-2xl px-4 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              Access Available Notes Without an Account
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Browse, read and download available notes without signing in.
              Creating a free account gives you access to a personal
              dashboard, study progress, completed chapters, bookmarks,
              recently viewed content and download history.
            </p>

            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="btn-primary w-full sm:w-auto">
                Create Account
              </Link>

              <Link href="/login" className="btn-secondary w-full sm:w-auto">
                Login
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

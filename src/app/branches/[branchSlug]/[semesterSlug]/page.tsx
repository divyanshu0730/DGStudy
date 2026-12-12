import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicSupabase } from "@/lib/supabase/public";
import Breadcrumbs from "@/components/Breadcrumbs";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 3600; // page 1 ghante tak cache rahega

const siteUrl = "https://dgstudy.in";
const logoUrl = "/icon.png";

type SemesterPageProps = {
  params: {
    branchSlug: string;
    semesterSlug: string;
  };
};

type SubjectRow = {
  id: string;
  name: string;
  slug: string;
  subject_code: string | null;
  order_index: number | null;
  chapters: { id: string }[] | null;
};

type SemesterRow = {
  id: string;
  semester_number: number;
  name: string;
  slug: string;
  branches: { id: string; name: string; slug: string };
  subjects: SubjectRow[] | null;
};

// Branch + semester + subjects ek hi query me
const loadSemester = cache(
  async (branchSlug: string, semesterSlug: string) => {
    const { data, error } = await publicSupabase
      .from("semesters")
      .select(
        `id, semester_number, name, slug,
         branches!inner ( id, name, slug ),
         subjects ( id, name, slug, subject_code, order_index, chapters ( id ) )`
      )
      .eq("slug", semesterSlug)
      .eq("branches.slug", branchSlug)
      .maybeSingle();

    if (error) {
      console.error("Semester query failed:", error.message);
    }
    if (!data) return null;

    const semester = data as unknown as SemesterRow;
    const branch = semester.branches;
    const subjects = [...(semester.subjects ?? [])].sort(
      (a, b) =>
        (a.order_index ?? Number.MAX_SAFE_INTEGER) -
        (b.order_index ?? Number.MAX_SAFE_INTEGER)
    );

    return { branch, semester, subjects };
  }
);

export async function generateMetadata({
  params,
}: SemesterPageProps): Promise<Metadata> {
  const result = await loadSemester(params.branchSlug, params.semesterSlug);

  if (!result) {
    return {
      title: "Semester Not Found",
      robots: { index: false, follow: true },
    };
  }

  const { branch, semester } = result;
  const title = `${semester.name} — ${branch.name} Diploma Notes`;
  const description = `Explore subjects and study notes for ${semester.name} of ${branch.name} on DGStudy. Find Diploma and Polytechnic study materials organized for exam preparation.`;
  const canonicalUrl = `${siteUrl}/branches/${branch.slug}/${semester.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | DGStudy`,
      description,
      url: canonicalUrl,
      siteName: "DGStudy",
      type: "website",
      locale: "en_IN",
      images: [{ url: logoUrl, alt: "DGStudy Logo" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | DGStudy`,
      description,
      images: [{ url: logoUrl, alt: "DGStudy Logo" }],
    },
  };
}

export default async function SemesterPage({ params }: SemesterPageProps) {
  const result = await loadSemester(params.branchSlug, params.semesterSlug);

  if (!result) notFound();

  const { branch, semester, subjects } = result;

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Branches", href: "/branches" },
            { label: branch.name, href: `/branches/${branch.slug}` },
            { label: semester.name },
          ]}
        />

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {semester.name}
        </h1>

        <p className="text-sm text-slate-600">{branch.name}</p>

        <div className="mt-5 space-y-2">
          {subjects.map((sub) => (
            <Link
              key={sub.id}
              href={`/branches/${branch.slug}/${semester.slug}/${sub.slug}`}
              className="card flex items-center justify-between p-4"
            >
              <div>
                <div className="font-medium text-slate-900">{sub.name}</div>

                <div className="text-xs text-slate-500">
                  {sub.subject_code ? `${sub.subject_code} · ` : ""}
                  {sub.chapters?.length || 0} chapter
                  {sub.chapters?.length === 1 ? "" : "s"}
                </div>
              </div>

              <span className="text-slate-400">›</span>
            </Link>
          ))}

          {subjects.length === 0 && (
            <p className="card p-4 text-sm text-slate-500">
              No subjects added for this semester yet.
            </p>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
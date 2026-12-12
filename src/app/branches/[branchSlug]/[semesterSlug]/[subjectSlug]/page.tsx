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

type SubjectPageProps = {
  params: {
    branchSlug: string;
    semesterSlug: string;
    subjectSlug: string;
  };
};

type ChapterRow = {
  id: string;
  name: string;
  slug: string;
  chapter_number: number | null;
  order_index: number | null;
};

type SubjectRow = {
  id: string;
  name: string;
  slug: string;
  subject_code: string | null;
  description: string | null;
  semesters: {
    id: string;
    name: string;
    slug: string;
    semester_number: number;
    branches: { id: string; name: string; slug: string };
  };
  chapters: ChapterRow[] | null;
};

// Branch + semester + subject + chapters ek hi query me
const loadSubject = cache(
  async (branchSlug: string, semesterSlug: string, subjectSlug: string) => {
    const { data, error } = await publicSupabase
      .from("subjects")
      .select(
        `id, name, slug, subject_code, description,
         semesters!inner (
           id, name, slug, semester_number,
           branches!inner ( id, name, slug )
         ),
         chapters ( id, name, slug, chapter_number, order_index )`
      )
      .eq("slug", subjectSlug)
      .eq("semesters.slug", semesterSlug)
      .eq("semesters.branches.slug", branchSlug)
      .maybeSingle();

    if (error) {
      console.error("Subject query failed:", error.message);
    }
    if (!data) return null;

    const subject = data as unknown as SubjectRow;
    const semester = subject.semesters;
    const branch = semester.branches;
    const chapters = [...(subject.chapters ?? [])].sort(
      (a, b) =>
        (a.order_index ?? Number.MAX_SAFE_INTEGER) -
        (b.order_index ?? Number.MAX_SAFE_INTEGER)
    );

    return { branch, semester, subject, chapters };
  }
);

export async function generateMetadata({
  params,
}: SubjectPageProps): Promise<Metadata> {
  const result = await loadSubject(
    params.branchSlug,
    params.semesterSlug,
    params.subjectSlug
  );

  if (!result) {
    return {
      title: "Subject Not Found",
      robots: { index: false, follow: true },
    };
  }

  const { branch, semester, subject } = result;
  const title = `${subject.name} — ${semester.name}, ${branch.name}`;
  const customDescription = subject.description?.trim();
  const description = customDescription
    ? customDescription.length > 160
      ? `${customDescription.slice(0, 157).trimEnd()}...`
      : customDescription
    : `Explore chapter-wise notes and study materials for ${subject.name}, ${semester.name}, ${branch.name} on DGStudy. Prepare for Diploma and Polytechnic examinations with organized study notes.`;
  const canonicalUrl = `${siteUrl}/branches/${branch.slug}/${semester.slug}/${subject.slug}`;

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

export default async function SubjectPage({ params }: SubjectPageProps) {
  const result = await loadSubject(
    params.branchSlug,
    params.semesterSlug,
    params.subjectSlug
  );

  if (!result) notFound();

  const { branch, semester, subject, chapters } = result;

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Branches", href: "/branches" },
            { label: branch.name, href: `/branches/${branch.slug}` },
            {
              label: semester.name,
              href: `/branches/${branch.slug}/${semester.slug}`,
            },
            { label: subject.name },
          ]}
        />

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {subject.name}
        </h1>

        {subject.subject_code && (
          <p className="text-sm text-slate-600">{subject.subject_code}</p>
        )}

        {subject.description && (
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {subject.description}
          </p>
        )}

        <h2 className="mt-5 text-sm font-semibold text-slate-700">Chapters</h2>

        <div className="mt-2 space-y-2">
          {chapters.map((ch) => (
            <Link
              key={ch.id}
              href={`/branches/${branch.slug}/${semester.slug}/${subject.slug}/${ch.slug}`}
              className="card flex items-center justify-between p-4"
            >
              <span className="font-medium text-slate-900">{ch.name}</span>
              <span className="text-slate-400">›</span>
            </Link>
          ))}

          {chapters.length === 0 && (
            <p className="card p-4 text-sm text-slate-500">
              No chapters added for this subject yet.
            </p>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
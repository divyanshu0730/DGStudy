import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicSupabase } from "@/lib/supabase/public";
import Breadcrumbs from "@/components/Breadcrumbs";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChapterActions from "./ChapterActions";

export const revalidate = 3600; // page 1 ghante tak cache rahega

const siteUrl = "https://dgstudy.in";
const logoUrl = "/icon.png";

type ChapterPageProps = {
  params: {
    branchSlug: string;
    semesterSlug: string;
    subjectSlug: string;
    chapterSlug: string;
  };
};

type ChapterRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  chapter_number: number | null;
  subjects: {
    id: string;
    name: string;
    slug: string;
    semesters: {
      id: string;
      name: string;
      slug: string;
      semester_number: number;
      branches: { id: string; name: string; slug: string };
    };
  };
};

type NoteRow = {
  id: string;
  title: string | null;
  description: string | null;
};

// cache() se metadata aur page dono ek hi result use karte hain
const loadChapter = cache(
  async (
    branchSlug: string,
    semesterSlug: string,
    subjectSlug: string,
    chapterSlug: string
  ) => {
    // Query 1: chapter + uske upar ka poora path ek saath
    const { data } = await publicSupabase
      .from("chapters")
      .select(
        `id, name, slug, description, chapter_number,
         subjects!inner (
           id, name, slug,
           semesters!inner (
             id, name, slug, semester_number,
             branches!inner ( id, name, slug )
           )
         )`
      )
      .eq("slug", chapterSlug)
      .eq("subjects.slug", subjectSlug)
      .eq("subjects.semesters.slug", semesterSlug)
      .eq("subjects.semesters.branches.slug", branchSlug)
      .maybeSingle();

    if (!data) return null;

    const chapter = data as unknown as ChapterRow;
    const subject = chapter.subjects;
    const semester = subject.semesters;
    const branch = semester.branches;

    // Query 2: latest published note
    const { data: noteData } = await publicSupabase
      .from("notes")
      .select("id, title, description")
      .eq("chapter_id", chapter.id)
      .eq("published", true)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    const note = (noteData ?? null) as NoteRow | null;

    return { branch, semester, subject, chapter, note };
  }
);

export async function generateMetadata({
  params,
}: ChapterPageProps): Promise<Metadata> {
  const result = await loadChapter(
    params.branchSlug,
    params.semesterSlug,
    params.subjectSlug,
    params.chapterSlug
  );

  if (!result) {
    return {
      title: "Chapter Not Found",
      robots: { index: false, follow: true },
    };
  }

  const { branch, semester, subject, chapter } = result;
  const title = `${chapter.name} — ${subject.name}`;
  const description =
    chapter.description ||
    `Read ${chapter.name} notes for ${subject.name}, ${semester.name}, ${branch.name}. Access Diploma and Polytechnic study material on DGStudy.`;
  const canonicalUrl = `${siteUrl}/branches/${branch.slug}/${semester.slug}/${subject.slug}/${chapter.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | DGStudy`,
      description,
      url: canonicalUrl,
      siteName: "DGStudy",
      type: "article",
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

export default async function ChapterPage({ params }: ChapterPageProps) {
  const result = await loadChapter(
    params.branchSlug,
    params.semesterSlug,
    params.subjectSlug,
    params.chapterSlug
  );

  if (!result) notFound();

  const { branch, semester, subject, chapter, note } = result;

  const path = `/branches/${branch.slug}/${semester.slug}/${subject.slug}/${chapter.slug}`;

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Branches", href: "/branches" },
            { label: branch.name, href: `/branches/${branch.slug}` },
            {
              label: semester.name,
              href: `/branches/${branch.slug}/${semester.slug}`,
            },
            {
              label: subject.name,
              href: `/branches/${branch.slug}/${semester.slug}/${subject.slug}`,
            },
            { label: chapter.name },
          ]}
        />

        <div className="mt-2 text-sm font-medium text-slate-500">
          Chapter {chapter.chapter_number ?? ""}
        </div>

        <h1 className="text-xl font-bold text-slate-900">{chapter.name}</h1>

        {chapter.description && (
          <p className="mt-1 text-sm text-slate-600">{chapter.description}</p>
        )}

        {note?.description && (
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {note.description}
          </p>
        )}

        <div className="mt-4">
          <ChapterActions
            chapterId={chapter.id}
            path={path}
            hasNote={!!note}
          />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
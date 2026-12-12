
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicSupabase } from "@/lib/supabase/public";
import Breadcrumbs from "@/components/Breadcrumbs";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 3600;

const siteUrl = "https://dgstudy.in";
const logoUrl = "/icon.png";

type BranchPageProps = {
  params: {
    branchSlug: string;
  };
};

type SemesterRow = {
  id: string;
  semester_number: number;
  name: string;
  slug: string;
  subjects: { id: string }[] | null;
};

type BranchRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  semesters: SemesterRow[] | null;
};

const loadBranch = cache(async (branchSlug: string) => {
  const { data, error } = await publicSupabase
    .from("branches")
    .select(
      "id, name, slug, description, semesters ( id, semester_number, name, slug, subjects ( id ) )"
    )
    .eq("slug", branchSlug)
    .maybeSingle();

  if (error) {
    console.error("Branch query failed:", error.message);
  }

  if (!data) return null;

  const branch = data as unknown as BranchRow;

  const semesters = [...(branch.semesters ?? [])].sort(
    (a, b) => a.semester_number - b.semester_number
  );

  return { branch, semesters };
});

export async function generateMetadata({
  params,
}: BranchPageProps): Promise<Metadata> {
  const result = await loadBranch(params.branchSlug);

  if (!result) {
    return {
      title: "Branch Not Found",
      robots: { index: false, follow: true },
    };
  }

  const { branch } = result;
  const title = `${branch.name} Diploma Notes`;
  const description =
    branch.description ||
    `Explore ${branch.name} Diploma and Polytechnic notes on DGStudy. Find semester-wise subjects and chapter-wise study materials for exam preparation.`;
  const canonicalUrl = `${siteUrl}/branches/${branch.slug}`;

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

export default async function BranchPage({ params }: BranchPageProps) {
  const result = await loadBranch(params.branchSlug);

  if (!result) notFound();

  const { branch, semesters } = result;

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Branches", href: "/branches" },
            { label: branch.name },
          ]}
        />

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {branch.name}
        </h1>

        {branch.description && (
          <p className="mt-1 text-sm text-slate-600">
            {branch.description}
          </p>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {semesters.map((s) => {
            const subjectCount = s.subjects?.length ?? 0;

            return (
              <Link
                key={s.id}
                href={`/branches/${branch.slug}/${s.slug}`}
                className="card flex flex-col items-center justify-center p-4"
              >
                <div className="text-xs text-slate-500">Semester</div>

                <div className="text-xl font-bold text-brand-700">
                  {s.semester_number}
                </div>

                <div
                  className={`mt-1 text-center text-xs ${
                    subjectCount > 0
                      ? "text-slate-500"
                      : "font-medium text-amber-600"
                  }`}
                >
                  {subjectCount > 0
                    ? `${subjectCount} Subjects`
                    : "Coming Soon"}
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

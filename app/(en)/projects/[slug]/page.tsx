import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudies } from "@/content";
import { CaseStudyView } from "@/components/document-view";
import { documentMetadata } from "@/lib/site-metadata";

export const dynamicParams = false;
export function generateStaticParams() { return caseStudies.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) return {};
  return documentMetadata(study, `/projects/${slug}/`, "en");
}
export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) notFound();
  return <CaseStudyView study={study} />;
}

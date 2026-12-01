import type { Metadata } from "next";
import { caseStudies } from "@/content";
import { documentMetadata } from "@/lib/site-metadata";
export { default } from "@/app/(en)/projects/[slug]/page";

export const dynamicParams = false;
export function generateStaticParams() { return caseStudies.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  return study ? documentMetadata(study, `/projects/${slug}/`, "zh") : {};
}

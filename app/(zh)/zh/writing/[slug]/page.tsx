import type { Metadata } from "next";
import { articles } from "@/content";
import { documentMetadata } from "@/lib/site-metadata";
export { default } from "@/app/(en)/writing/[slug]/page";

export const dynamicParams = false;
export function generateStaticParams() { return articles.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return article ? documentMetadata(article, `/writing/${slug}/`, "zh") : {};
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles } from "@/content";
import { ArticleView } from "@/components/document-view";
import { documentMetadata } from "@/lib/site-metadata";

export const dynamicParams = false;
export function generateStaticParams() { return articles.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) return {};
  return documentMetadata(article, `/writing/${slug}/`, "en");
}
export default async function WritingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  return <ArticleView article={article} />;
}

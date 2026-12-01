import { articles } from "@/content";
import { WritingIndex } from "@/components/document-view";
import { writingMetadata } from "@/lib/site-metadata";

export const metadata = writingMetadata("en");
export default function WritingPage() { return <WritingIndex articles={articles} />; }

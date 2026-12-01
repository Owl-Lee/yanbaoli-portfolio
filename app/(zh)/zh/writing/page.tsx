import { articles } from "@/content";
import { WritingIndex } from "@/components/document-view";
import { writingMetadata } from "@/lib/site-metadata";

export const metadata = writingMetadata("zh");
export default function ChineseWritingPage() { return <WritingIndex articles={articles} />; }

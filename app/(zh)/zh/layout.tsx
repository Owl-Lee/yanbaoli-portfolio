import DocumentLayout from "@/components/document-layout";
import { homeMetadata } from "@/lib/site-metadata";

export const metadata = homeMetadata("zh");
export default function ChineseLayout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout language="zh">{children}</DocumentLayout>;
}

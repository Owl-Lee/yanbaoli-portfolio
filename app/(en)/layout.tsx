import DocumentLayout from "@/components/document-layout";
import { homeMetadata } from "@/lib/site-metadata";

export const metadata = homeMetadata("en");
export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout language="en">{children}</DocumentLayout>;
}

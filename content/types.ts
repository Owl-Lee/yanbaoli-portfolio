export type Language = "en" | "zh";
export type Localized = Record<Language, string>;
export type Source = { label: string | Localized; url: string };
export type Section = { id: string; title: Localized; paragraphs: Localized[] };
export type CaseExample = {
  sectionId: string;
  title: Localized;
  intro: Localized;
  input: { label: Localized; code: string };
  output: { label: Localized; code: string };
  note: Localized;
};
export type CaseStudy = {
  slug: string;
  project: string;
  title: Localized;
  summary: Localized;
  role: Localized;
  period: string;
  status: Localized;
  image: { src: string; alt: Localized; caption?: Localized; width?: number; height?: number };
  sections: Section[];
  flow: { title: Localized; steps: Localized[] };
  example?: CaseExample;
  sources: Source[];
};
export type Article = {
  slug: string;
  kind: "engineering" | "personal";
  title: Localized;
  summary: Localized;
  date: string;
  readingMinutes: number;
  status: "draft" | "published";
  relatedProject?: string;
  sections: Section[];
  sources: Source[];
};

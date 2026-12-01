import caseData from "./case-studies.json";
// Only the selected build's content can enter page props and browser bundles.
// Build preparation merges ignored local drafts only for an explicit preview.
import articleData from "./generated/articles.json";
import type { Article, CaseStudy } from "./types";

export const caseStudies = caseData as CaseStudy[];
export const articles = [...articleData as Article[]].sort((a, b) => b.date.localeCompare(a.date));

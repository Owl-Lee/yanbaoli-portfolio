import type { Article, Language } from "./types";

/** Approximate reading time, counting CJK characters separately from Latin words. */
export function readingMinutes(article: Article, language: Language): number {
  const text = [article.summary[language], ...article.sections.flatMap((section) =>
    [section.title[language], ...section.paragraphs.map((paragraph) => paragraph[language])],
  )].join(" ");
  const cjk = text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu) ?? [];
  const words = text.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu, " ").match(/[\p{L}\p{N}]+/gu) ?? [];
  return Math.max(1, Math.ceil(cjk.length / 300 + words.length / 200));
}

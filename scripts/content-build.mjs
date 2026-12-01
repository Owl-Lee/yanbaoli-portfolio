import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = new URL("../", import.meta.url);
export const output = new URL("dist/client/", root);
export const generated = new URL("content/generated/", root);
export const modes = ["production", "preview"];

export function requireMode(value) {
  if (!modes.includes(value)) throw new Error("Explicit content mode must be production or preview.");
  return value;
}

export async function readAuthoringContent() {
  const [articleSource, localSource, caseSource] = await Promise.all([
    readFile(new URL("content/articles.json", root), "utf8"),
    readFile(new URL("content/articles.local.json", root), "utf8").catch((error) => {
      if (error.code === "ENOENT") return "[]";
      throw error;
    }),
    readFile(new URL("content/case-studies.json", root), "utf8"),
  ]);
  const publicArticles = JSON.parse(articleSource);
  const localArticles = JSON.parse(localSource);
  const caseStudies = JSON.parse(caseSource);
  if (![publicArticles, localArticles, caseStudies].every(Array.isArray)) throw new Error("Content files must contain arrays.");
  if (publicArticles.some(({ status }) => status !== "published")) {
    throw new Error("content/articles.json may contain only published articles. Keep unapproved drafts in the ignored content/articles.local.json file.");
  }
  if (localArticles.some(({ status }) => status !== "draft")) {
    throw new Error("content/articles.local.json may contain only drafts. Move approved articles to content/articles.json and mark them published.");
  }
  const articles = [...publicArticles, ...localArticles];
  for (const [kind, documents] of [["article", articles], ["case study", caseStudies]]) {
    const slugs = new Set();
    for (const document of documents) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(document.slug) || slugs.has(document.slug)) {
        throw new Error(`Invalid or duplicate ${kind} slug: ${document.slug}`);
      }
      slugs.add(document.slug);
      if (kind === "article" && !["draft", "published"].includes(document.status)) {
        throw new Error(`Article ${document.slug} must explicitly be draft or published.`);
      }
    }
  }
  const sourceDigest = createHash("sha256").update(articleSource).update("\0").update(localSource).update("\0").update(caseSource).digest("hex");
  return { articles, publicArticles, localArticles, caseStudies, sourceDigest };
}

export function selectedArticles(articles, mode) {
  return articles.filter((article) => mode === "preview" || article.status === "published");
}

export async function filesUnder(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(fileURLToPath(directory), entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Unexpected symlink in build output: ${filename}`);
    if (entry.isDirectory()) files.push(...await filesUnder(new URL(`${entry.name}/`, directory)));
    else if (entry.isFile()) files.push(filename);
  }
  return files;
}

// Check readable strings as well as the common serializations used by HTML,
// JavaScript and RSC payloads. Repeated decoding covers a JSON string in HTML.
export function decodedText(value) {
  let text = value;
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  for (let pass = 0; pass < 3; pass++) {
    text = text.replace(/\\u\{([\da-f]+)\}|\\u([\da-f]{4})|\\x([\da-f]{2})/gi, (match, point, unicode, byte) => {
      const code = parseInt(point ?? unicode ?? byte, 16);
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    })
      .replace(/\\([\\"'/])/g, "$1")
      .replace(/\\[nrt]/g, " ")
      .replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
        if (entity.startsWith("#")) {
          const hexadecimal = entity[1].toLowerCase() === "x";
          const point = parseInt(entity.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
          return point <= 0x10ffff ? String.fromCodePoint(point) : match;
        }
        return entities[entity.toLowerCase()] ?? match;
      });
  }
  return text.replace(/\s+/g, " ");
}

export function draftFingerprints(articles) {
  const entries = [];
  for (const article of articles.filter(({ status }) => status === "draft")) {
    entries.push({ slug: article.slug, field: "route", text: article.slug });
    for (const language of ["en", "zh"]) {
      for (const [field, value] of [["title", article.title?.[language]], ["summary", article.summary?.[language]]]) {
        if (!value?.trim()) throw new Error(`Draft ${article.slug} is missing ${language} ${field}.`);
        entries.push({ slug: article.slug, field: `${field}.${language}`, text: decodedText(value) });
      }
      for (const section of article.sections ?? []) {
        for (const [index, paragraph] of (section.paragraphs ?? []).entries()) {
          const value = paragraph[language];
          if (!value?.trim()) throw new Error(`Draft ${article.slug} is missing ${language} paragraph.`);
          entries.push({ slug: article.slug, field: `${section.id}.${index}.${language}`, text: decodedText(value) });
        }
      }
    }
  }
  return entries;
}

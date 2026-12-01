import { writeFile } from "node:fs/promises";
import { readAuthoringContent } from "./content-build.mjs";
import { localizeHref } from "../lib/language.mjs";

const root = new URL("../", import.meta.url);
const { caseStudies: cases, articles } = await readAuthoringContent();
const routes = ["/", "/writing/", ...cases.map(({ slug }) => `/projects/${slug}/`), ...articles.filter(({ status }) => status === "published").map(({ slug }) => `/writing/${slug}/`)];
const urls = routes.flatMap((route) => ["en", "zh"].map((language) => ({ route, path: localizeHref(route, language, false) })));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(({ route, path }) => `  <url><loc>https://yanbaoli.me${path}</loc><xhtml:link rel="alternate" hreflang="en" href="https://yanbaoli.me${route}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="https://yanbaoli.me${localizeHref(route, "zh", false)}"/></url>`).join("\n")}\n</urlset>\n`;
await writeFile(new URL("public/sitemap.xml", root), xml);
console.log(`Sitemap: ${urls.length} public pages; drafts excluded.`);

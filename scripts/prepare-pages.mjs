import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { generated, readAuthoringContent } from "./content-build.mjs";

// Vinext beta.2 redirects its own prerender requests with trailingSlash=true.
// Keep its default flat export and provide directory indexes for GitHub Pages.
// Plain <a> navigation makes each document work without a server-side router.
const root = new URL("../", import.meta.url);
const output = new URL("dist/client/", root);
const { caseStudies: cases, sourceDigest } = await readAuthoringContent();
const articles = JSON.parse(await readFile(new URL("articles.json", generated), "utf8"));
const mode = JSON.parse(await readFile(new URL("build-mode.json", generated), "utf8"));
if (mode.sourceDigest !== sourceDigest) throw new Error("Authoring content changed during the build; rebuild before publication.");
const englishPaths = ["writing", ...cases.map(({ slug }) => `projects/${slug}`), ...articles.map(({ slug }) => `writing/${slug}`)];
const paths = [...englishPaths, "zh", ...englishPaths.map((path) => `zh/${path}`)];
for (const path of paths) {
  await mkdir(new URL(`${path}/`, output), { recursive: true });
  await copyFile(new URL(`${path}.html`, output), new URL(`${path}/index.html`, output));
}
await writeFile(new URL("portfolio-build.json", output), `${JSON.stringify(mode, null, 2)}\n`);
console.log(`GitHub Pages: prepared ${paths.length} directory routes.`);

import { mkdir, writeFile } from "node:fs/promises";
import { generated, readAuthoringContent, requireMode, selectedArticles } from "./content-build.mjs";

// No environment toggle can turn the default production command into a preview.
const mode = requireMode(process.argv[2] ?? "production");
if (process.argv.length > 3) throw new Error("Unexpected content preparation arguments.");
const { articles, sourceDigest } = await readAuthoringContent();
const selected = selectedArticles(articles, mode);
await mkdir(generated, { recursive: true });
await writeFile(new URL("articles.json", generated), `${JSON.stringify(selected, null, 2)}\n`);
await writeFile(new URL("build-mode.json", generated), `${JSON.stringify({ schemaVersion: 1, mode, sourceDigest, languages: ["en", "zh"], articleSlugs: selected.map(({ slug }) => slug) }, null, 2)}\n`);
console.log(`Prepared ${mode} content: ${selected.length} article(s).${mode === "preview" ? " Local review only; not deployable." : " Drafts excluded from imported data."}`);

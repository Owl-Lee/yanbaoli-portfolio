import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { decodedText, draftFingerprints, filesUnder, output, readAuthoringContent, selectedArticles } from "./content-build.mjs";

export async function verifyBuild(expectedMode) {
  assert.ok(["production", "preview"].includes(expectedMode), "Verification must request production or preview explicitly.");
  const manifest = JSON.parse(await readFile(new URL("portfolio-build.json", output), "utf8"));
  assert.equal(manifest.schemaVersion, 1, "Unknown build manifest schema.");
  assert.equal(manifest.mode, expectedMode, "Refusing to use an artifact from a different content mode.");
  assert.deepEqual(manifest.languages, ["en", "zh"], "Build must include real English and Chinese static documents.");
  const { articles, caseStudies, sourceDigest } = await readAuthoringContent();
  assert.equal(manifest.sourceDigest, sourceDigest, "Content changed after this build. Rebuild before using the artifact.");
  const selected = selectedArticles(articles, expectedMode);
  assert.deepEqual(manifest.articleSlugs, selected.map(({ slug }) => slug), "Build contains an unexpected set of articles.");

  const englishRoutes = ["", "writing/", ...caseStudies.map(({ slug }) => `projects/${slug}/`), ...selected.map(({ slug }) => `writing/${slug}/`)];
  for (const route of [...englishRoutes, ...englishRoutes.map((route) => `zh/${route}`)]) {
    assert.ok((await stat(new URL(`${route}index.html`, output))).isFile(), `Missing static directory entry for /${route}`);
  }

  if (expectedMode === "production") {
    const fingerprints = draftFingerprints(articles);
    const files = await filesUnder(output);
    for (const filename of files) {
      // Search all output bytes, not just route HTML. Draft props can otherwise
      // leak through client chunks, RSC payloads, source maps or copied JSON.
      const text = decodedText(await readFile(filename, "utf8"));
      for (const entry of fingerprints) {
        assert.ok(!text.includes(entry.text), `Draft content leaked into ${filename}: ${entry.slug} (${entry.field}).`);
      }
      for (const article of articles.filter(({ status }) => status === "draft")) {
        assert.ok(!filename.replaceAll("\\", "/").includes(`/writing/${article.slug}`), `Draft route leaked: ${filename}`);
      }
    }
    console.log(`Production gate passed: ${files.length} output files checked; no draft routes, titles, summaries or body paragraphs.`);
  } else {
    console.log("Preview artifact verified. Production deployment gate will reject this mode.");
  }
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await verifyBuild(process.argv[2] ?? "production");
}

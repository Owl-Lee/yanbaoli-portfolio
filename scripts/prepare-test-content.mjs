import { writeFile } from "node:fs/promises";
import { root } from "./content-build.mjs";

// CI has no personal local drafts. Use explicitly synthetic content to exercise
// real preview routes, serialized browser content and the publication gate.
// Never overwrite an author's private local file.
if (process.env.CI !== "true") throw new Error("Synthetic draft setup is for CI only; local review uses the author's existing drafts.");
const fixture = {
  slug: "build-isolation-fixture",
  kind: "engineering",
  title: { en: "Synthetic build isolation fixture", zh: "构建隔离测试样稿" },
  summary: { en: "Automated test data with no personal claims. This must never appear in a production export.", zh: "不包含个人经历的自动化测试数据，不能出现在生产产物中。" },
  date: "2000-01-01",
  readingMinutes: 1,
  status: "draft",
  sections: [{
    id: "isolation-check",
    title: { en: "Isolation check", zh: "隔离检查" },
    paragraphs: [{ en: "BUILD_ISOLATION_BODY_7f8b1c: this synthetic paragraph exists only to test draft exclusion.", zh: "BUILD_ISOLATION_ZH_7f8b1c：这一合成段落仅用于检查草稿隔离。" }],
  }],
  sources: [{ label: { en: "Repository", zh: "项目仓库" }, url: "https://github.com/Owl-Lee/yanbaoli-portfolio" }],
};
await writeFile(new URL("content/articles.local.json", root), `${JSON.stringify([fixture], null, 2)}\n`, { flag: "wx" });
console.log("Prepared one synthetic, non-personal CI draft in the ignored local content file.");

import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { request as httpRequest } from "node:http";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { verifyBuild } from "../scripts/verify-build.mjs";
import { filesUnder, readAuthoringContent, selectedArticles } from "../scripts/content-build.mjs";
import { createPreviewServer } from "../scripts/serve-preview.mjs";
import { languageFromPath, localizeHref, withoutLanguagePrefix } from "../lib/language.mjs";

const output = path.resolve(fileURLToPath(new URL("../dist/client/", import.meta.url)));
const origin = "https://yanbaoli.me";
const { caseStudies, articles: allArticles, publicArticles, localArticles } = await readAuthoringContent();
const buildManifest = JSON.parse(await readFile(path.join(output, "portfolio-build.json"), "utf8"));
assert.ok(["production", "preview"].includes(buildManifest.mode), "Build must have an explicit content mode");
const articles = selectedArticles(allArticles, buildManifest.mode);
const documents = [
  ...caseStudies.map((document) => ({ ...document, route: `/projects/${document.slug}/` })),
  ...articles.map((document) => ({ ...document, route: `/writing/${document.slug}/` })),
];

function decodeEntities(value) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
    if (entity.startsWith("#")) {
      const hexadecimal = entity[1].toLowerCase() === "x";
      return String.fromCodePoint(parseInt(entity.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10));
    }
    return named[entity.toLowerCase()] ?? match;
  });
}

function normalize(value) { return value.replace(/\s+/g, " ").trim(); }

// Hydration payloads and metadata must not make absent page content pass.
function withoutPayloads(html) {
  return html.replace(/<!--[^]*?-->/g, "").replace(/<(script|style|template)\b[^>]*>[^]*?<\/\1\s*>/gi, "");
}

function visibleText(html) {
  return normalize(decodeEntities(withoutPayloads(html).replace(/<head\b[^>]*>[^]*?<\/head>/gi, "").replace(/<[^>]*>/g, " ")));
}

function attributes(source) {
  return Object.fromEntries([...source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)]
    .map((match) => [match[1].toLowerCase(), decodeEntities(match[2] ?? match[3] ?? match[4] ?? "")]));
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map((match) => attributes(match[1]));
}

function hrefs(html) { return tags(withoutPayloads(html), "a").map((tag) => tag.href).filter(Boolean); }

function localPaths(html, route = "/") {
  return new Set(hrefs(html).map((href) => new URL(href, `${origin}${route}`))
    .filter((url) => url.origin === origin).map((url) => decodeURIComponent(url.pathname)));
}

async function isFile(filename) {
  try { return (await stat(filename)).isFile(); } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return false;
    throw error;
  }
}

async function readPage(route) {
  const relative = route.replace(/^\//, "").replace(/\/$/, "");
  const candidates = relative ? [`${relative}/index.html`, `${relative}.html`] : ["index.html"];
  for (const candidate of candidates) {
    const filename = path.join(output, candidate);
    if (await isFile(filename)) return { route, filename, html: await readFile(filename, "utf8") };
  }
  assert.fail(`Missing exported page ${route}; checked ${candidates.join(", ")}`);
}

const englishPages = ["/", "/writing/", ...documents.map(({ route }) => route)];
const requiredPages = [...englishPages, ...englishPages.map((route) => localizeHref(route, "zh", false))];
const pages = () => Promise.all(requiredPages.map(readPage));

function expectText(html, text, context) {
  assert.ok(visibleText(html).includes(normalize(text)), `${context}: missing rendered text ${JSON.stringify(text)}`);
}

function localized(value, context) {
  assert.ok(value && typeof value === "object" && !Array.isArray(value), `${context}: expected localized text`);
  for (const language of ["en", "zh"]) {
    assert.equal(typeof value[language], "string", `${context}.${language}: expected a string`);
    assert.ok(value[language].trim(), `${context}.${language}: cannot be blank`);
  }
}

function validateLocalizedTree(value, context) {
  if (!value || typeof value !== "object") return;
  if (Object.hasOwn(value, "en") || Object.hasOwn(value, "zh")) localized(value, context);
  for (const [key, child] of Object.entries(value)) validateLocalizedTree(child, `${context}.${key}`);
}

test("content has complete bilingual fields and unambiguous document anchors", () => {
  assert.ok(caseStudies.length >= 2, "expected the two project case studies");
  assert.ok(publicArticles.every(({ status }) => status === "published"), "tracked article data must never contain drafts");
  assert.ok(localArticles.every(({ status }) => status === "draft"), "local review data must contain only drafts");
  const slugs = new Set();
  for (const document of [...caseStudies, ...allArticles]) {
    assert.match(document.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!slugs.has(document.slug), `duplicate document slug: ${document.slug}`);
    slugs.add(document.slug);
    validateLocalizedTree(document, document.slug);
    localized(document.title, `${document.slug}.title`);
    localized(document.summary, `${document.slug}.summary`);
    assert.ok(document.sections.length > 0, `${document.slug}: no sections`);
    const ids = new Set(["top", "main-content", "site-navigation", "sources", "flow-title"]);
    for (const section of document.sections) {
      assert.match(section.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(!ids.has(section.id), `${document.slug}: duplicate or reserved section id ${section.id}`);
      ids.add(section.id);
      localized(section.title, `${document.slug}.${section.id}.title`);
      assert.ok(section.paragraphs.length > 0, `${document.slug}.${section.id}: no paragraphs`);
      section.paragraphs.forEach((paragraph, index) => localized(paragraph, `${document.slug}.${section.id}.${index}`));
    }
    assert.ok(document.sources.length > 0, `${document.slug}: no sources`);
    for (const source of document.sources) {
      if (typeof source.label === "string") assert.ok(source.label.trim(), `${document.slug}: empty source label`);
      else localized(source.label, `${document.slug}.source.label`);
      assert.equal(new URL(source.url).protocol, "https:");
    }
  }
  for (const study of caseStudies) {
    for (const key of ["role", "status"]) localized(study[key], `${study.slug}.${key}`);
    localized(study.image.alt, `${study.slug}.image.alt`);
    localized(study.flow.title, `${study.slug}.flow.title`);
    assert.ok(study.sections.length >= 4 && study.sections.length <= 6, `${study.slug}: expected 4–6 sections`);
    assert.ok(study.flow.steps.length >= 3 && study.flow.steps.length <= 5, `${study.slug}: expected 3–5 workflow steps`);
    study.flow.steps.forEach((step, index) => localized(step, `${study.slug}.flow.${index}`));
    assert.ok(study.sources.length >= 2, `${study.slug}: expected at least two evidence sources`);
    if (study.example) {
      assert.ok(study.sections.some(({ id }) => id === study.example.sectionId), `${study.slug}: example must belong to an existing section`);
      for (const field of ["title", "intro", "note"]) localized(study.example[field], `${study.slug}.example.${field}`);
      for (const field of ["input", "output"]) {
        localized(study.example[field].label, `${study.slug}.example.${field}.label`);
        assert.ok(typeof study.example[field].code === "string" && study.example[field].code.trim(), `${study.slug}: empty ${field} example`);
      }
    }
  }
  assert.ok(slugs.has("videoharvester") && slugs.has("admind"));
  assert.ok(allArticles.every((article) => ["engineering", "personal"].includes(article.kind)));
});

test("production output excludes draft routes and bundled content; preview cannot pass the production gate", async () => {
  await verifyBuild(buildManifest.mode);
  if (buildManifest.mode === "preview") {
    await assert.rejects(() => verifyBuild("production"), /different content mode/);
    for (const draft of allArticles.filter(({ status }) => status === "draft")) {
      const { html } = await readPage(`/writing/${draft.slug}/`);
      expectText(html, draft.title.en, `preview ${draft.slug}`);
      for (const section of draft.sections) {
        for (const paragraph of section.paragraphs) expectText(html, paragraph.en, `preview ${draft.slug}`);
      }
    }
  } else {
    const sitemap = await readFile(path.join(output, "sitemap.xml"), "utf8");
    for (const draft of allArticles.filter(({ status }) => status === "draft")) {
      for (const prefix of ["", "zh"]) {
        assert.equal(await isFile(path.join(output, prefix, "writing", `${draft.slug}.html`)), false, `draft flat page: ${prefix}/${draft.slug}`);
        assert.equal(await isFile(path.join(output, prefix, "writing", draft.slug, "index.html")), false, `draft directory page: ${prefix}/${draft.slug}`);
      }
      assert.ok(!sitemap.includes(`/writing/${draft.slug}`), `draft sitemap entry: ${draft.slug}`);
    }
  }
});

test("application modules consume generated content instead of importing the authoring draft file", async () => {
  async function sourceFiles(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      if (entry.name === "generated") continue;
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) files.push(...await sourceFiles(filename));
      else if (/\.[cm]?[jt]sx?$/.test(entry.name)) files.push(filename);
    }
    return files;
  }
  for (const directory of ["app", "components", "content"]) {
    for (const filename of await sourceFiles(fileURLToPath(new URL(`../${directory}/`, import.meta.url)))) {
      const source = await readFile(filename, "utf8");
      const references = [...source.matchAll(/(?:from\s*|import\s*\(|require\s*\()\s*["']([^"']*articles(?:\.local)?\.json)["']/g)];
      for (const [, reference] of references) assert.ok(reference.includes("/generated/"), `${filename}: raw authoring article import leaks drafts (${reference})`);
    }
  }
});

test("local static preview serves pages, typed assets and real 404s without caching or path traversal", async (context) => {
  const server = await createPreviewServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  context.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const port = server.address().port;
  function request(target, method = "GET") {
    return new Promise((resolve, reject) => {
      const req = httpRequest({ hostname: "127.0.0.1", port, path: target, method }, (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }));
        response.on("error", reject);
      });
      req.on("error", reject);
      req.end();
    });
  }
  const home = await request("/");
  assert.equal(home.status, 200);
  assert.match(home.headers["content-type"], /^text\/html/);
  assert.equal(home.headers["cache-control"], "no-store");
  const script = tags(home.body.toString(), "script").find((tag) => tag.src?.startsWith("/"))?.src;
  assert.ok(script, "expected a real browser script to test its MIME type");
  const js = await request(script);
  assert.equal(js.status, 200);
  assert.match(js.headers["content-type"], /^text\/javascript/);
  const rscFile = (await filesUnder(new URL("../dist/client/", import.meta.url))).find((filename) => filename.endsWith(".rsc"));
  if (rscFile) {
    const rsc = await request(`/${path.relative(output, rscFile).split(path.sep).join("/")}`);
    assert.equal(rsc.status, 200);
    assert.match(rsc.headers["content-type"], /^text\/x-component/);
  }
  const pdf = await request("/Yanbao-Li-Resume.pdf", "HEAD");
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers["content-type"], "application/pdf");
  assert.ok(Number(pdf.headers["content-length"]) > 0);
  assert.equal(pdf.body.length, 0);
  assert.equal((await request("/writing/")).status, 200);
  const missing = await request("/this-route-does-not-exist/");
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, await readFile(path.join(output, "404.html")));
  assert.equal((await request("/%2e%2e/package.json")).status, 403);
  assert.equal((await request("/%2e%2e%5cpackage.json")).status, 400);
  assert.equal((await request("/%")).status, 400);
  assert.equal((await request("/", "POST")).status, 405);
});

test("exports every page with its own metadata and accessible navigation", async () => {
  const exported = await pages();
  for (const { html, route } of exported) {
    const markup = withoutPayloads(html);
    const language = languageFromPath(route);
    const englishRoute = withoutLanguagePrefix(route);
    const zh = language === "zh";
    assert.equal(tags(markup, "html")[0]?.lang, zh ? "zh-CN" : "en", `${route}: language must already be correct in static HTML`);
    const canonicals = tags(markup, "link").filter((tag) => tag.rel === "canonical");
    assert.equal(canonicals.length, 1, `${route}: expected one canonical link`);
    assert.equal(new URL(canonicals[0].href).href, `${origin}${route}`, `${route}: incorrect canonical`);
    const alternates = tags(markup, "link").filter((tag) => tag.rel === "alternate");
    for (const [hreflang, expectedRoute] of [["en", englishRoute], ["zh-CN", localizeHref(englishRoute, "zh", false)]]) {
      assert.ok(alternates.some((tag) => tag.hreflang === hreflang && new URL(tag.href).href === `${origin}${expectedRoute}`), `${route}: missing ${hreflang} alternate`);
    }
    if (englishRoute !== "/") {
      const expectedTitle = englishRoute === "/writing/" ? (zh ? "写作 — 李彦宝" : "Writing — Yanbao Li") : documents.find((document) => document.route === englishRoute).title[language];
      const twitterTitles = tags(markup, "meta").filter((tag) => tag.name === "twitter:title");
      assert.equal(twitterTitles.length, 1, `${route}: expected one Twitter title`);
      assert.equal(twitterTitles[0].content, expectedTitle, `${route}: Twitter title must describe this page`);
    }
    assert.ok(tags(markup, "meta").some((tag) => tag["http-equiv"]?.toLowerCase() === "content-security-policy"));
    assert.ok(tags(markup, "meta").some((tag) => tag.name === "referrer" && tag.content === "strict-origin-when-cross-origin"));
    assert.ok(tags(markup, "main").some((tag) => tag.id === "main-content"), `${route}: missing main landmark`);
    assert.ok(hrefs(markup).includes("#main-content"), `${route}: missing skip link`);
    const ids = [...markup.matchAll(/<[a-z][\w:-]*\b([^>]*)>/gi)].map((match) => attributes(match[1]).id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length, `${route}: duplicate HTML ids`);
    const header = [...markup.matchAll(/<header\b[^>]*>([^]*?)<\/header>/gi)]
      .map((match) => match[1]).find((content) => tags(content, "nav").some((tag) => tag["aria-label"] === (zh ? "主导航" : "Primary navigation")));
    assert.ok(header, `${route}: missing primary site header`);
    const controls = tags(header, "button");
    const menu = controls.find((tag) => tag["aria-controls"]);
    assert.ok(menu && menu.type === "button", `${route}: mobile navigation needs a button`);
    assert.equal(menu["aria-expanded"], "false", `${route}: menu should initially be collapsed`);
    assert.ok(menu["aria-label"], `${route}: menu needs an accessible name`);
    assert.ok(tags(header, "nav").some((tag) => tag.id === menu["aria-controls"]), `${route}: menu does not control an existing nav`);
    const languageLinks = tags(header, "a");
    const english = languageLinks.find((tag) => tag["aria-label"] === "Switch to English");
    const chinese = languageLinks.find((tag) => tag["aria-label"] === "切换到中文");
    assert.ok(english?.href && chinese?.href, `${route}: language selection must work without JavaScript`);
    assert.equal(new URL(english.href, origin).pathname, englishRoute);
    assert.equal(new URL(english.href, origin).searchParams.get("lang"), "en");
    assert.equal(new URL(chinese.href, origin).pathname, localizeHref(englishRoute, "zh", false));
    assert.equal(english["aria-current"], zh ? undefined : "true");
    assert.equal(chinese["aria-current"], zh ? "true" : undefined);
    assert.doesNotMatch(html, /Your site is taking shape|codex-preview|C:\/Users\/|E:\/Code\//i);
  }
});

test("case studies and articles contain complete English and Chinese text before JavaScript runs", async () => {
  for (const document of documents) for (const language of ["en", "zh"]) {
    const route = localizeHref(document.route, language, false);
    const { html } = await readPage(route);
    const title = html.match(/<title\b[^>]*>([^]*?)<\/title>/i)?.[1];
    assert.ok(title && decodeEntities(title).includes(document.title[language]), `${route}: incorrect page title`);
    const h1 = withoutPayloads(html).match(/<h1\b[^>]*>([^]*?)<\/h1>/i)?.[1];
    assert.equal(visibleText(h1 ?? ""), document.title[language], `${route}: incorrect visible title`);
    expectText(html, document.summary[language], route);
    const sections = new Map([...withoutPayloads(html).matchAll(/<section\b([^>]*)>([^]*?)<\/section>/gi)]
      .map((match) => [attributes(match[1]).id, match[2]]));
    for (const section of document.sections) {
      assert.ok(sections.has(section.id), `${document.route}: missing section ${section.id}`);
      const sectionHtml = sections.get(section.id);
      expectText(sectionHtml, section.title[language], `${route}#${section.id}`);
      for (const paragraph of section.paragraphs) expectText(sectionHtml, paragraph[language], `${route}#${section.id}`);
      assert.ok(hrefs(html).includes(`#${section.id}`), `${document.route}: missing contents link to ${section.id}`);
    }
    for (const source of document.sources) assert.ok(hrefs(html).includes(source.url), `${document.route}: missing evidence link ${source.url}`);
    if (document.flow) {
      expectText(html, document.role[language], route);
      expectText(html, document.status[language], route);
      expectText(html, document.flow.title[language], route);
      for (const step of document.flow.steps) expectText(html, step[language], route);
      assert.ok(tags(html, "img").some((tag) => tag.src === document.image.src && tag.alt === document.image.alt[language]));
    }
    if (document.example) {
      const example = document.example;
      const sectionHtml = sections.get(example.sectionId);
      assert.ok(sectionHtml, `${route}: example section does not render`);
      assert.ok(tags(sectionHtml, "figure").some((tag) => tag.class?.split(" ").includes("caseExample")), `${route}: missing example figure`);
      for (const value of [example.title[language], example.intro[language], example.input.label[language], example.input.code, example.output.label[language], example.output.code, example.note[language]]) {
        expectText(sectionHtml, value, `${route}: rendered example`);
      }
    }
    if (document.status === "draft") {
      const robots = tags(html, "meta").filter((tag) => tag.name?.toLowerCase() === "robots").map((tag) => tag.content).join(",");
      assert.match(robots, /\bnoindex\b/i, `${document.route}: draft must not be indexed`);
      assert.match(visibleText(html), language === "zh" ? /草稿\s*·\s*待作者审阅/ : /Draft\s*·\s*for author review/, `${route}: draft label must be visible`);
      expectText(html, language === "zh" ? "审阅版本。这篇文章在作者确认前不会包含在正式发布的网站中。" : "Review copy. This article is excluded from the public build until the author approves it.", `${route}: author-review notice`);
    }
  }
});

test("Chinese home and writing index are real translated HTML with Chinese document links", async () => {
  const [{ html: home }, { html: writing }] = await Promise.all([readPage("/zh/"), readPage("/zh/writing/")]);
  const h1 = withoutPayloads(home).match(/<h1\b[^>]*>([^]*?)<\/h1>/i)?.[1];
  assert.match(visibleText(h1 ?? ""), /李彦宝/);
  assert.doesNotMatch(visibleText(home), /Hi, I’m Yan\./);
  expectText(home, "跳到正文", "Chinese home");
  expectText(writing, "写作", "Chinese writing index");
  for (const document of caseStudies) assert.ok(localPaths(home, "/zh/").has(`/zh/projects/${document.slug}/`));
  for (const article of articles) {
    expectText(writing, article.title.zh, "Chinese writing index");
    expectText(writing, article.summary.zh, "Chinese writing index");
    assert.ok(localPaths(writing, "/zh/writing/").has(`/zh/writing/${article.slug}/`));
  }
  assert.ok(hrefs(writing).includes("https://writing.yanbaoli.me/"));
});

test("home and writing index expose the new documents while keeping existing portfolio entry points", async () => {
  const [{ html: home }, { html: writing }] = await Promise.all([readPage("/"), readPage("/writing/")]);
  const homePaths = localPaths(home);
  const writingPaths = localPaths(writing, "/writing/");
  const recentSlugs = new Set([...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2).map(({ slug }) => slug));
  for (const document of documents) {
    if (!document.route.startsWith("/writing/") || recentSlugs.has(document.slug)) {
      assert.ok(homePaths.has(document.route), `home: missing document link ${document.route}`);
    }
    if (document.route.startsWith("/writing/")) {
      assert.ok(writingPaths.has(document.route), `writing index: missing ${document.route}`);
      expectText(writing, document.title.en, "writing index");
      expectText(writing, document.summary.en, "writing index");
    }
  }
  expectText(writing, "Writing", "writing index");
  for (const id of ["top", "projects", "writing", "research", "about", "awards"]) {
    assert.ok([...withoutPayloads(home).matchAll(/<[a-z][\w:-]*\b([^>]*)>/gi)].some((match) => attributes(match[1]).id === id), `home: missing ${id}`);
  }
  for (const text of ["Hi, I’m Yan.", "Stony Brook University", "Anhui University", "Research & modeling", "About & education", "Awards & leadership", "Skills & interests", "CUMCM", "MCM/ICM", "VideoHarvester", "AdMind", "Sona"]) expectText(home, text, "home");
  for (const href of [
    "/writing/", "/Yanbao-Li-Resume.pdf", "/cumcm-2025-drone-optimization-paper.pdf", "/mcm-icm-2025-problem-f-public.pdf",
    "mailto:liyanbao06@outlook.com", "https://github.com/Owl-Lee", "https://github.com/Owl-Lee/VideoHarvester",
    "https://github.com/Owl-Lee/AdMind", "https://github.com/Owl-Lee/Sona", "https://github.com/Owl-Lee/VideoHarvester/releases/latest",
    "https://sona.yanbaoli.me/", "https://www.linkedin.com/in/yanbao-li-772a45377/",
  ]) assert.ok(href.startsWith("/") ? homePaths.has(href) : hrefs(home).includes(href), `home: missing existing entry point ${href}`);
  assert.ok(hrefs(writing).includes("https://writing.yanbaoli.me/"), "writing: missing existing archive");
  for (const src of ["/projects/videoharvester-ui.png", "/projects/admind-ui.png", "/projects/sona-player.jpg", "/yanbao-li-photo.jpg", "/brands/sbu-logo.jpg", "/brands/ahu-logo.png"]) {
    assert.ok(tags(home, "img").some((tag) => tag.src === src && tag.alt?.trim()), `home: missing image or alt text ${src}`);
  }
  assert.ok(tags(home, "meta").some((tag) => tag.property === "og:image" && tag.content?.endsWith("/og.png")));
  assert.ok(tags(home, "meta").some((tag) => tag.name === "twitter:card" && tag.content === "summary_large_image"));
  const structured = [...home.matchAll(/<script\b([^>]*)>([^]*?)<\/script>/gi)]
    .filter((match) => attributes(match[1]).type === "application/ld+json").map((match) => JSON.parse(match[2]));
  assert.ok(structured.some((data) => data["@type"] === "Person" && data.name === "Yanbao Li"));
});

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => entry.isDirectory()
    ? htmlFiles(path.join(directory, entry.name))
    : entry.isFile() && entry.name.endsWith(".html") ? [path.join(directory, entry.name)] : []));
  return nested.flat();
}

function routeForFile(filename) {
  const relative = path.relative(output, filename).split(path.sep).join("/");
  return `/${relative}`.replace(/index\.html$/, "");
}

test("every exported HTML page resolves its local links and assets on static hosting", async () => {
  await Promise.all([".nojekyll", "404.html", "robots.txt", "sitemap.xml"].map((filename) => access(path.join(output, filename))));
  const files = await htmlFiles(output);
  assert.ok(files.length >= requiredPages.length, "too few exported HTML pages");
  const checked = new Set();
  const extensions = new Set();
  for (const filename of files) {
    const html = await readFile(filename, "utf8");
    const route = routeForFile(filename);
    assert.doesNotMatch(html, /\/_vinext\/image\?/, `${route}: images must work without an image server`);
    // Keep script start tags (including src), but ignore their JSON/JavaScript bodies.
    const markup = html.replace(/<!--[^]*?-->/g, "").replace(/(<(script|style)\b[^>]*>)[^]*?(<\/\2\s*>)/gi, "$1$3");
    for (const match of markup.matchAll(/<[a-z][\w:-]*\b([^>]*)>/gi)) {
      const attrs = attributes(match[1]);
      for (const value of [attrs.href, attrs.src].filter(Boolean)) {
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) continue;
        const url = new URL(value, `${origin}${route}`);
        const pathname = decodeURIComponent(url.pathname);
        if (checked.has(pathname)) continue;
        checked.add(pathname);
        const target = path.resolve(output, `.${pathname}`);
        assert.ok(target === output || target.startsWith(`${output}${path.sep}`), `${route}: local reference escapes export: ${value}`);
        // Slash URLs need directory indexes on GitHub Pages. Finding foo.html alone is insufficient.
        const candidates = pathname.endsWith("/") ? [path.join(target, "index.html")]
          : path.extname(pathname) ? [target] : [target, path.join(target, "index.html"), `${target}.html`];
        const found = (await Promise.all(candidates.map(isFile))).some(Boolean);
        assert.ok(found, `${route}: missing local target ${value}; checked ${candidates.map((candidate) => path.relative(output, candidate)).join(", ")}`);
        extensions.add(path.extname(pathname).toLowerCase());
      }
    }
  }
  for (const extension of [".js", ".css", ".jpg", ".png", ".pdf"]) assert.ok(extensions.has(extension), `expected exported references to ${extension} assets`);
});

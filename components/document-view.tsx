"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { articles as availableArticles, caseStudies } from "@/content";
import { homeContent, WRITING_URL } from "@/content/home";
import { readingMinutes } from "@/content/reading";
import type { Article, CaseExample, CaseStudy, Localized, Section, Source } from "@/content/types";
import SiteHeader from "./site-header";
import { useLanguage } from "./language-provider";

const words = {
  en: { home: "Home", work: "Selected work", writing: "Writing", case: "Project case study", contents: "On this page", sources: "Sources & further reading", role: "My contribution", period: "Project period", status: "Scope", draft: "Draft · for author review", minutes: "min read", engineering: "Engineering notes", personal: "Making & learning", back: "Back to top", archive: "Visit the writing archive", writingIntro: "Notes on building software, making decisions, and learning along the way.", more: "Read the note", draftNote: "Review copy. This article is excluded from the public build until the author approves it.", related: "Continue exploring", source: "Source code", empty: "Essays and earlier posts are collected in the writing archive." },
  zh: { home: "首页", work: "代表作品", writing: "写作", case: "项目案例", contents: "本文目录", sources: "资料与延伸阅读", role: "我的工作", period: "项目时间", status: "范围", draft: "草稿 · 待作者审阅", minutes: "分钟阅读", engineering: "工程笔记", personal: "制作与学习", back: "回到顶部", archive: "前往随笔存档", writingIntro: "记录软件制作中的选择，也留下一些学习过程中的思考。", more: "阅读全文", draftNote: "审阅版本。这篇文章在作者确认前不会包含在正式发布的网站中。", related: "继续了解", source: "查看源码", empty: "随笔与旧文章保留在写作存档中，可以从那里继续阅读。" },
};

function PageTitle({ title }: { title: Localized }) {
  const { language } = useLanguage();
  useEffect(() => { document.title = `${title[language]} — ${language === "zh" ? "李彦宝" : "Yanbao Li"}`; }, [title, language]);
  return null;
}

function Footer() {
  const { language, localizedHref } = useLanguage();
  return <footer className="shell siteFooter documentFooter"><span>© 2026 Yanbao Li</span><a href={localizedHref("/")}>{words[language].home}</a><a href="#top">{words[language].back}</a></footer>;
}

function Example({ example }: { example: CaseExample }) {
  const { language } = useLanguage();
  return <figure className="caseExample">
    <figcaption><h3>{example.title[language]}</h3><p>{example.intro[language]}</p></figcaption>
    <div className="examplePair">{[example.input, example.output].map((item, index) => <div key={index}>
      <h4>{item.label[language]}</h4><pre><code>{item.code}</code></pre>
    </div>)}</div>
    <p className="exampleNote">{example.note[language]}</p>
  </figure>;
}

function ReadingBody({ sections, sources, example }: { sections: Section[]; sources: Source[]; example?: CaseExample }) {
  const { language } = useLanguage();
  const t = words[language];
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const mobileContents = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const ids = [...sections.map((section) => section.id), ...(sources.length ? ["sources"] : [])];
      let current = ids[0] ?? "";
      for (const id of ids) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 150) current = id;
      }
      setActiveId(current);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.cancelAnimationFrame(frame); };
  }, [sections, sources.length]);
  const closeContents = () => { if (mobileContents.current) mobileContents.current.open = false; };
  const contents = <ol>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`} onClick={closeContents} aria-current={activeId === section.id ? "location" : undefined}>{section.title[language]}</a></li>)}{sources.length > 0 && <li><a href="#sources" onClick={closeContents} aria-current={activeId === "sources" ? "location" : undefined}>{t.sources}</a></li>}</ol>;
  return <div className="readingGrid">
    <aside className="readingAside">
      <nav className="desktopContents" aria-label={t.contents}><p className="kicker">{t.contents}</p>{contents}</nav>
      <details className="mobileContents" ref={mobileContents}><summary>{t.contents}</summary><nav aria-label={t.contents}>{contents}</nav></details>
    </aside>
    <div className="readingProse">
      {sections.map((section) => <section key={section.id} id={section.id} tabIndex={-1}><h2>{section.title[language]}</h2>{section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph[language]}</p>)}{example?.sectionId === section.id && <Example example={example} />}</section>)}
      {sources.length > 0 && <section className="sourceSection" id="sources" tabIndex={-1}><h2>{t.sources}</h2><ul>{sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{typeof source.label === "string" ? source.label : source.label[language]}</a></li>)}</ul></section>}
    </div>
  </div>;
}

function RelatedReading({ projectSlug, articleSlug }: { projectSlug?: string; articleSlug?: string }) {
  const { language, localizedHref } = useLanguage();
  const matchingArticles = availableArticles.filter((item) => item.slug !== articleSlug && (!projectSlug || item.relatedProject === projectSlug)).slice(0, 1);
  const nextProject = articleSlug ? caseStudies.find((study) => study.slug === projectSlug) : caseStudies[(caseStudies.findIndex((study) => study.slug === projectSlug) + 1) % caseStudies.length];
  if (!matchingArticles.length && !nextProject) return null;
  return <section className="relatedReading" aria-labelledby="related-heading"><h2 id="related-heading">{words[language].related}</h2><div>
    {nextProject && <a href={localizedHref(`/projects/${nextProject.slug}/`)}><span>{nextProject.project} · {words[language].case}</span><strong>{nextProject.title[language]}</strong></a>}
    {matchingArticles.map((article) => <a key={article.slug} href={localizedHref(`/writing/${article.slug}/`)}><span>{words[language][article.kind]}{article.status === "draft" ? ` · ${words[language].draft}` : ""}</span><strong>{article.title[language]}</strong></a>)}
  </div></section>;
}

export function CaseStudyView({ study }: { study: CaseStudy }) {
  const { language, localizedHref } = useLanguage();
  const t = words[language];
  const project = homeContent[language].projects.find((item) => item.caseSlug === study.slug);
  return <><PageTitle title={study.title} /><SiteHeader /><main id="main-content" className="documentPage" tabIndex={-1}><div className="shell" id="top">
    <nav className="breadcrumbs" aria-label={language === "en" ? "Breadcrumb" : "页面路径"}><a href={localizedHref("/")}>{t.home}</a><span aria-hidden="true">/</span><a href={localizedHref("/#projects")}>{t.work}</a><span aria-hidden="true">/</span><span>{study.project}</span></nav>
    <header className="caseHero"><div><p className="kicker">{t.case} / {study.project}</p><h1>{study.title[language]}</h1><p className="documentLead">{study.summary[language]}</p>
      {project && <div className="caseActions"><a className="button buttonPrimary" href={project.websiteUrl} target="_blank" rel="noreferrer">{project.websiteLabel}</a><a className="textLink" href={project.sourceUrl} target="_blank" rel="noreferrer">{t.source}</a></div>}
    </div><figure className="caseHeroImage"><a href={study.image.src} target="_blank" rel="noreferrer" aria-label={language === "zh" ? `${study.project}：查看完整截图` : `${study.project}: view full screenshot`}><Image src={study.image.src} alt={study.image.alt[language]} width={study.image.width ?? 1100} height={study.image.height ?? 733} priority unoptimized /></a><figcaption>{study.image.caption?.[language] ?? study.image.alt[language]}<span>{language === "zh" ? "点击图片查看大图" : "Open image for full size"}</span></figcaption></figure></header>
    <dl className="caseFacts"><div><dt>{t.role}</dt><dd>{study.role[language]}</dd></div><div><dt>{t.period}</dt><dd>{study.period}</dd></div><div><dt>{t.status}</dt><dd>{study.status[language]}</dd></div></dl>
    <section className="flowPanel" aria-labelledby="flow-title"><h2 id="flow-title">{study.flow.title[language]}</h2><ol>{study.flow.steps.map((step, index) => <li key={index}>{step[language]}</li>)}</ol></section>
    <ReadingBody sections={study.sections} sources={study.sources} example={study.example} /><RelatedReading projectSlug={study.slug} />
    <div className="readingEnd"><a className="button buttonSecondary" href={localizedHref("/#projects")}>{t.work}</a><a className="textLink" href={localizedHref("/writing/")}>{t.writing}</a></div>
  </div></main><Footer /></>;
}

export function ArticleView({ article }: { article: Article }) {
  const { language, localizedHref } = useLanguage();
  const t = words[language];
  return <><PageTitle title={article.title} /><SiteHeader /><main id="main-content" className="documentPage" tabIndex={-1}><div className="shell" id="top">
    <nav className="breadcrumbs" aria-label={language === "en" ? "Breadcrumb" : "页面路径"}><a href={localizedHref("/")}>{t.home}</a><span aria-hidden="true">/</span><a href={localizedHref("/writing/")}>{t.writing}</a></nav>
    <header className="articleHero"><p className="kicker">{t[article.kind]}</p><h1>{article.title[language]}</h1><p className="documentLead">{article.summary[language]}</p><div className="writingMeta"><span>Yanbao Li</span><time dateTime={article.date}>{article.status === "draft" ? (language === "zh" ? "起草于 " : "Drafted ") : ""}{article.date}</time><span>{readingMinutes(article, language)} {t.minutes}</span>{article.status === "draft" && <span className="badge">{t.draft}</span>}</div></header>
    {article.status === "draft" && <p className="draftNotice">{t.draftNote}</p>}
    <ReadingBody sections={article.sections} sources={article.sources} /><RelatedReading projectSlug={article.relatedProject} articleSlug={article.slug} />
    <div className="readingEnd"><a className="button buttonSecondary" href={localizedHref("/writing/")}>{t.writing}</a><a className="textLink" href={localizedHref("/#projects")}>{t.work}</a></div>
  </div></main><Footer /></>;
}

export function WritingIndex({ articles }: { articles: Article[] }) {
  const { language, localizedHref } = useLanguage();
  const t = words[language];
  return <><PageTitle title={{ en: "Writing", zh: "写作" }} /><SiteHeader /><main id="main-content" className="documentPage writingIndex" tabIndex={-1}><div className="shell" id="top">
    <nav className="breadcrumbs" aria-label={language === "en" ? "Breadcrumb" : "页面路径"}><a href={localizedHref("/")}>{t.home}</a><span aria-hidden="true">/</span><span>{t.writing}</span></nav>
    <header className="articleHero"><p className="kicker">{language === "zh" ? "笔记 / Yanbao Li" : "Notes / Yanbao Li"}</p><h1>{t.writing}</h1><p className="documentLead">{t.writingIntro}</p></header>
    {articles.length === 0 && <p className="archiveIntro">{t.empty}</p>}
    <div className="writingGrid">{articles.map((article) => <article className="writingCard" key={article.slug}><div className="writingMeta"><span>{t[article.kind]}</span><time dateTime={article.date}>{article.date}</time>{article.status === "draft" && <span className="badge">{t.draft}</span>}</div><h2><a className="writingCardLink" href={localizedHref(`/writing/${article.slug}/`)}>{article.title[language]}</a></h2><p>{article.summary[language]}</p><div className="writingCardBottom"><span>{readingMinutes(article, language)} {t.minutes}</span><a className="textLink" href={localizedHref(`/writing/${article.slug}/`)} aria-label={`${t.more} — ${article.title[language]}`}>{t.more}</a></div></article>)}</div>
    <div className="writingSectionActions"><a className="textLink" href={WRITING_URL} target="_blank" rel="noreferrer">{t.archive}</a><a className="textLink" href={localizedHref("/#projects")}>{t.work}</a></div>
  </div></main><Footer /></>;
}

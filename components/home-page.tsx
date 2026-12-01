"use client";

import Image from "next/image";
import { useEffect } from "react";
import EmailContact from "./email-contact";
import SiteHeader from "./site-header";
import { useLanguage } from "./language-provider";
import { homeContent, EMAIL, RESUME_URL, GITHUB_URL, LINKEDIN_URL, WRITING_URL } from "../content/home";
import { articles as availableArticles } from "../content";
import { readingMinutes } from "../content/reading";

const articles = availableArticles.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2zM8 19H5V9.5h3V19zM6.5 8.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM19 19h-3v-4.6c0-1.1 0-2.5-1.5-2.5S12.7 13 12.7 14.3V19h-3V9.5h2.9v1.3a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.6 2 3.6 4.7V19z" />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </svg>
  );
}

export default function Home() {
  const { language, localizedHref } = useLanguage();
  const t = homeContent[language];
  const zh = language === "zh";

  useEffect(() => {
    document.title = language === "zh"
      ? "李彦宝（Yan）— 个人主页"
      : "Yanbao Li (Yan) — Software Engineering · Applied AI";
  }, [language]);

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <section className="profileHero" id="top">
          <div className="shell">
            <div className="heroGrid">
              <div>
                <Image className="avatar" src="/yanbao-li-photo.jpg" alt="" width={76} height={76} unoptimized />
                <p className="greeting">{t.greeting}</p>
                <h1>{t.name.primary} <span className="altName">{t.name.alt}</span></h1>
                <p className="statusPill"><i aria-hidden="true" /><span>{t.status}</span></p>
                <p className="intro">{t.intro.before}<b>{t.intro.strong}</b>{t.intro.after}</p>
                <div className="heroActions">
                  <a className="button buttonPrimary" href={localizedHref("/#projects")}>{t.seeProjects}</a>
                  <a className="button buttonSecondary" href={RESUME_URL} target="_blank" rel="noreferrer">{t.viewResume}</a>
                </div>
                <ul className="profileLinks">
                  <li><a href={GITHUB_URL} target="_blank" rel="noreferrer"><GitHubIcon />GitHub</a></li>
                  <li><a href={LINKEDIN_URL} target="_blank" rel="noreferrer"><LinkedInIcon />LinkedIn</a></li>
                  <li><a href={localizedHref("/writing/")}><PenIcon /><span>{t.writingLabel}</span></a></li>
                  <li><a href={`mailto:${EMAIL}`}><MailIcon />{EMAIL}</a></li>
                </ul>
              </div>
              <figure className="portrait">
                <Image src="/yanbao-li-photo.jpg" alt={t.photoAlt} width={512} height={768} sizes="300px" priority unoptimized />
                <figcaption><b>Yanbao Li</b><span>{t.photoRole}</span></figcaption>
              </figure>
            </div>
            <ul className="quickFacts">
              {t.facts.map(([label, value]) => (
                <li key={label}><span>{label}</span><b>{value}</b></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="contentSection" id="projects" aria-labelledby="projects-heading">
          <div className="shell">
            <div className="sectionHeading">
              <h2 id="projects-heading">{t.projectsTitle}</h2>
              <p>{t.projectsIntro}</p>
            </div>
            <div className="projectList">
              {t.projects.map((project, index) => (
                <article className={`projectCard${index === 0 ? " featuredProject" : ""}`} key={project.title} data-reveal>
                  <figure className="projectShot">
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      width={project.image.width}
                      height={project.image.height}
                      style={project.image.position ? { objectPosition: project.image.position } : undefined}
                      sizes="(max-width: 980px) 100vw, 560px"
                      unoptimized
                    />
                    <figcaption>{project.image.caption} · {project.year}</figcaption>
                  </figure>
                  <div className="projectBody">
                    {index === 0 && <span className="featuredLabel">{zh ? "从这里开始 · 代表作品" : "Start here · Featured work"}</span>}
                    <span className="kicker">{project.kicker}</span>
                    <div className="projectTitle">
                      <h3>{project.title}</h3>
                      <span className={`badge${project.statusTone === "green" ? " badgeGreen" : ""}`}>{project.status}</span>
                    </div>
                    <p className="projectSummary">{project.summary}</p>
                    <ul className="projectHighlights">
                      {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                    </ul>
                    <ul className="chips">
                      {project.tags.slice(0, 3).map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                    <div className="projectActions">
                      {project.caseSlug && (
                        <a className="button buttonPrimary buttonSmall" href={localizedHref(`/projects/${project.caseSlug}/`)} aria-label={`${zh ? "阅读项目案例" : "Read case study"} — ${project.title}`}>
                          {zh ? "阅读项目案例" : "Read case study"}
                        </a>
                      )}
                      <a
                        className="textLink projectExternalLink"
                        href={project.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${project.websiteLabel} — ${project.title}`}
                      >
                        <span>{project.websiteLabel}</span>
                      </a>
                      <a
                        className="textLink projectExternalLink"
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t.source} — ${project.title}`}
                      >
                        <span>{t.source}</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contentSection writingSection" id="writing" aria-labelledby="writing-heading">
          <div className="shell">
            <div className="sectionHeading">
              <h2 id="writing-heading">{zh ? "最近写作" : "Recent writing"}</h2>
              <p>{zh ? "记录具体的制作过程，也留一点空间给思考。" : "Notes on making things, and the thinking that comes with it."}</p>
            </div>
            {articles.length === 0 && <p className="archiveIntro">{zh ? "随笔与旧文章保留在写作存档中，可以从那里继续阅读。" : "Essays and earlier posts live in the writing archive. Continue reading there."}</p>}
            <div className="writingGrid">
              {articles.map((article) => (
                <article className="writingCard" key={article.slug}>
                  <div className="writingMeta">
                    <span>{article.kind === "engineering" ? (zh ? "工程笔记" : "Engineering") : (zh ? "制作与思考" : "Making & thinking")}</span>
                    <time dateTime={article.date}>{article.date}</time>
                    {article.status === "draft" && <span className="badge">{zh ? "待审草稿" : "Draft for review"}</span>}
                  </div>
                  <h3><a className="writingCardLink" href={localizedHref("/writing/" + article.slug + "/")}>{article.title[language]}</a></h3>
                  <p>{article.summary[language]}</p>
                  <div className="writingMeta">
                    <span>{zh ? "约 " + readingMinutes(article, language) + " 分钟" : readingMinutes(article, language) + " min read"}</span>
                    <a className="textLink" href={localizedHref("/writing/" + article.slug + "/")} aria-label={(zh ? "阅读全文" : "Read article") + " — " + article.title[language]}>{zh ? "阅读全文" : "Read article"}</a>
                  </div>
                </article>
              ))}
            </div>
            <div className="writingSectionActions">
              <a className="textLink" href={localizedHref("/writing/")}>{zh ? "全部文章" : "All writing"}</a>
              <a className="textLink" href={WRITING_URL} target="_blank" rel="noreferrer">{zh ? "随笔存档" : "Writing archive"}</a>
            </div>
          </div>
        </section>

        <section className="contentSection" id="research" aria-labelledby="research-heading">
          <div className="shell">
            <div className="sectionHeading">
              <h2 id="research-heading">{t.researchTitle}</h2>
              <p>{t.researchIntro}</p>
            </div>
            <div className="researchGrid" data-reveal>
              {t.research.map((item) => (
                <article className="researchCard" key={item.title}>
                  <div className="researchMeta">
                    <span className="kicker">{item.kicker}</span>
                    <span className="researchYear">{item.year}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <div className="researchFooter">
                    {item.award && <span className="badge">{item.award}</span>}
                    {item.paperUrl && (
                      <a
                        className="textLink"
                        href={item.paperUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t.readPaper} — ${item.title}`}
                      >
                        {t.readPaper}
                      </a>
                    )}
                    {item.tags && (
                      <ul className="chips">
                        {item.tags.map((tag) => <li key={tag}>{tag}</li>)}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contentSection" id="about" aria-labelledby="about-heading">
          <div className="shell">
            <div className="sectionHeading">
              <h2 id="about-heading">{t.aboutTitle}</h2>
            </div>
            <div className="twoColumn" data-reveal>
              <div className="bio">
                {t.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <ul className="educationList" id="education">
                {t.education.map((item) => (
                  <li key={item.logo.src}>
                    <Image src={item.logo.src} alt={item.logo.alt} width={52} height={52} unoptimized />
                    <div>
                      <span className="educationDate">{item.date}</span>
                      <h3>{item.school}</h3>
                      <p>{item.degree}</p>
                      <small>{item.detail}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="contentSection" id="awards" aria-labelledby="awards-heading">
          <div className="shell">
            <div className="twoColumn" data-reveal>
              <div>
                <div className="sectionHeading">
                  <h2 id="awards-heading">{t.awardsTitle}</h2>
                </div>
                <ul className="awardList">
                  {t.awards.map(([year, title, result]) => (
                    <li key={`${year}-${title}`}>
                      <span className="awardYear">{year}</span>
                      <b>{title}</b>
                      {result && <span className="awardResult">{result}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="sectionHeading">
                  <h2>{t.skillsTitle}</h2>
                </div>
                <div className="skillGroups">
                  {t.skills.map((group) => (
                    <div key={group.title}>
                      <h3>{group.title}</h3>
                      <ul className="chips">
                        {group.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="shell">
          <section className="contactPanel" id="contact" aria-labelledby="contact-heading" data-reveal>
            <div>
              <h2 id="contact-heading">{t.contactTitle}</h2>
              <p>{t.contactBody}</p>
              <EmailContact language={language} />
            </div>
            <ul className="contactLinks">
              <li>
                <a href={RESUME_URL} target="_blank" rel="noreferrer">
                  <span className="contactLinkLabel">{t.resumePdf}</span>
                </a>
              </li>
              <li><a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub<span>Owl-Lee</span></a></li>
              <li><a href={LINKEDIN_URL} target="_blank" rel="noreferrer">LinkedIn</a></li>
              <li>
                <a href={WRITING_URL} target="_blank" rel="noreferrer">
                  <span className="contactLinkLabel">{zh ? "随笔存档" : "Writing archive"}</span><span>writing.yanbaoli.me</span>
                </a>
              </li>
            </ul>
          </section>
        </div>
      </main>

      <div className="shell">
        <footer className="siteFooter">
          <span>© 2026 Yanbao Li</span>
          <a href={localizedHref("/#top")}>{t.backToTop}</a>
        </footer>
      </div>
    </>
  );
}

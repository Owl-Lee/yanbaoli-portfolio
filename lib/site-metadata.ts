import type { Metadata } from "next";
import type { Article, CaseStudy, Language } from "@/content/types";
import { localizeHref } from "./language.mjs";

export function languageAlternates(route: string, language: Language) {
  return {
    canonical: localizeHref(route, language, false),
    languages: { en: route, "zh-CN": localizeHref(route, "zh", false), "x-default": route },
  };
}

export function homeMetadata(language: Language): Metadata {
  const zh = language === "zh";
  const title = zh ? "李彦宝（Yan）— 个人主页" : "Yanbao Li (Yan) — Software Engineering · Applied AI";
  const description = zh
    ? "李彦宝（Yan）的个人作品集：石溪大学 Information Systems 学生，制作以本地数据为主的桌面应用与可解释的 AI 服务。"
    : "Portfolio of Yanbao Li (Yan), a Stony Brook Information Systems student building local-first desktop apps and explainable AI services.";
  return {
    metadataBase: new URL("https://yanbaoli.me"), title, description,
    alternates: languageAlternates("/", language),
    icons: {
      icon: [{ url: "/favicon.png", type: "image/png", sizes: "256x256" }],
      apple: [{ url: "/favicon.png", type: "image/png", sizes: "256x256" }],
    },
    openGraph: { title, description, type: "website", url: localizeHref("/", language, false), locale: zh ? "zh_CN" : "en_US", alternateLocale: zh ? "en_US" : "zh_CN", images: [{ url: "/og.png", width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export function writingMetadata(language: Language): Metadata {
  const title = language === "zh" ? "写作 — 李彦宝" : "Writing — Yanbao Li";
  const description = language === "zh" ? "李彦宝关于软件制作、选择与学习的记录。" : "Notes on software, making things, and learning by Yanbao Li.";
  return {
    title, description, alternates: languageAlternates("/writing/", language),
    openGraph: { title, description, url: localizeHref("/writing/", language, false), type: "website" },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export function documentMetadata(document: Article | CaseStudy, route: string, language: Language): Metadata {
  const title = document.title[language];
  const description = document.summary[language];
  const images = "image" in document ? [document.image.src] : ["/og.png"];
  return {
    title: `${title} — ${language === "zh" ? "李彦宝" : "Yanbao Li"}`, description,
    alternates: languageAlternates(route, language),
    ...("kind" in document ? { robots: document.status === "draft" ? { index: false, follow: false } : { index: true, follow: true } } : {}),
    openGraph: { title, description, url: localizeHref(route, language, false), type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

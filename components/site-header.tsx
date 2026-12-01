"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RESUME_URL } from "../content/home";
import { useLanguage } from "./language-provider";
import { withoutLanguagePrefix } from "../lib/language.mjs";

export default function SiteHeader() {
  const { language, chooseLanguage, localizedHref, languageHref } = useLanguage();
  const pathname = usePathname();
  const pagePath = withoutLanguagePrefix(pathname || "/");
  const zh = language === "zh";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    const frame = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(false), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => firstLinkRef.current?.focus());
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", handleEscape);
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    };
    window.addEventListener("pointerdown", closeOutside);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);

  const links = [
    { href: "/#projects", label: zh ? "项目" : "Projects" },
    { href: "/writing/", label: zh ? "写作" : "Writing" },
    { href: "/#research", label: zh ? "科研" : "Research" },
    { href: "/#about", label: zh ? "关于" : "About" },
    { href: "/#contact", label: zh ? "联系" : "Contact" },
  ];

  return (
    <>
      <a className="skipLink" href="#main-content">{zh ? "跳到正文" : "Skip to content"}</a>
      <header ref={headerRef} className={`siteHeader${scrolled ? " scrolled" : ""}${open ? " menuOpen" : ""}`} onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
        <div className="shell headerInner">
          <a className="identity" href={localizedHref("/")} aria-label={zh ? "李彦宝个人主页" : "Yanbao Li homepage"}>
            Yanbao Li <small>{zh ? "作品与写作" : "Work & writing"}</small>
          </a>
          <nav className="siteNavigation" id="site-navigation" aria-label={zh ? "主导航" : "Primary navigation"}>
            <ul className="navLinks">
              {links.map((link, index) => (
                <li key={link.href}>
                  <a
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={localizedHref(link.href)}
                    onClick={() => setOpen(false)}
                    aria-current={link.href === "/writing/" && pagePath.startsWith("/writing") ? "page" : link.href === "/#projects" && pagePath.startsWith("/projects") ? "location" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="mobileResumeLink"><a href={RESUME_URL} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{zh ? "简历（PDF）" : "Résumé (PDF)"}</a></li>
            </ul>
          </nav>
          <div className="headerActions">
            <div className="languageSwitch" role="group" aria-label={zh ? "语言选择" : "Language selection"}>
              {(["en", "zh"] as const).map((nextLanguage) => <a key={nextLanguage} href={languageHref(nextLanguage)} hrefLang={nextLanguage === "zh" ? "zh-CN" : "en"} lang={nextLanguage === "zh" ? "zh-CN" : "en"} aria-current={language === nextLanguage ? "true" : undefined} aria-label={nextLanguage === "en" ? "Switch to English" : "切换到中文"} onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                setOpen(false);
                chooseLanguage(nextLanguage);
              }}>{nextLanguage === "en" ? "EN" : "中"}</a>)}
            </div>
            <a className="button buttonPrimary buttonSmall" href={RESUME_URL} target="_blank" rel="noreferrer">{zh ? "简历" : "Résumé"}</a>
            <button
              ref={toggleRef}
              className="mobileMenuToggle"
              type="button"
              aria-expanded={open}
              aria-controls="site-navigation"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? (zh ? "关闭目录" : "Close navigation") : (zh ? "打开目录" : "Open navigation")}
            >
              <span>{open ? (zh ? "关闭" : "Close") : (zh ? "目录" : "Menu")}</span>
              <span aria-hidden="true">{open ? "−" : "+"}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

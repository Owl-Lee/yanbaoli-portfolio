"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import type { Language } from "../content/types";
import { LANGUAGE_STORAGE_KEY, localizeHref } from "../lib/language.mjs";

type LanguageContextValue = {
  language: Language;
  chooseLanguage: (language: Language) => void;
  localizedHref: (path: string) => string;
  languageHref: (language: Language) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
  };
}

export function LanguageProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage: Language }) {
  // The route's server-rendered language also initializes hydration. A language
  // change navigates to its actual static document instead of translating later.
  const language = initialLanguage;
  const pathname = usePathname();
  const currentLocation = useSyncExternalStore(subscribeLocation,
    () => `${window.location.pathname}${window.location.search}${window.location.hash}`,
    () => pathname || "/");

  const chooseLanguage = useCallback((nextLanguage: Language) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // The real language URL works even when browser storage is blocked.
    }
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const target = localizeHref(current, nextLanguage);
    if (target !== current) window.location.assign(target);
  }, []);

  const localizedHref = useCallback((path: string) => localizeHref(path, language), [language]);
  const languageHref = useCallback((nextLanguage: Language) => localizeHref(currentLocation, nextLanguage), [currentLocation]);

  const value = useMemo(() => ({ language, chooseLanguage, localizedHref, languageHref }), [language, chooseLanguage, localizedHref, languageHref]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}

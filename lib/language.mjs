/** @typedef {'en' | 'zh'} Language */

export const LANGUAGE_STORAGE_KEY = "yanbao-portfolio-language";

/** @param {string} pathname @returns {Language} */
export function languageFromPath(pathname) {
  return /^\/zh(?:\/|$)/.test(pathname) ? "zh" : "en";
}

/** @param {string} pathname */
export function withoutLanguagePrefix(pathname) {
  return pathname.replace(/^\/zh(?=\/|$)/, "") || "/";
}

/** @param {string} pathname */
export function isDocumentPath(pathname) {
  const base = withoutLanguagePrefix(pathname);
  return base === "/" || /^\/(?:projects|writing)(?:\/[^.?#]*)?\/?$/.test(base);
}

/**
 * Real language paths work before JavaScript runs. Explicit English prevents a
 * saved Chinese preference from overriding an English link opened in a new tab.
 * Assets, anchors and external URLs retain their original destinations.
 * @param {string} href
 * @param {Language} language
 * @param {boolean} [explicitEnglish]
 */
export function localizeHref(href, language, explicitEnglish = true) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const url = new URL(href, "https://yanbaoli.me");
  if (!isDocumentPath(url.pathname)) return href;
  const unprefixed = withoutLanguagePrefix(url.pathname);
  const base = unprefixed.endsWith("/") ? unprefixed : `${unprefixed}/`;
  url.pathname = language === "zh" ? `/zh${base}` : base;
  url.searchParams.delete("lang");
  if (language === "en" && explicitEnglish) url.searchParams.set("lang", "en");
  return `${url.pathname}${url.search}${url.hash}`;
}

// This self-contained function runs synchronously in <head>. It navigates legacy
// query/preference URLs to real static documents; it never rewrites or hides body
// text. Keep it dependency-free so the exact browser code is testable with node:vm.
/** @param {string} storageKey */
function bootstrapLanguage(storageKey) {
  const url = new URL(window.location.href);
  const chinesePath = /^\/zh(?:\/|$)/.test(url.pathname);
  const unprefixed = url.pathname.replace(/^\/zh(?=\/|$)/, "") || "/";
  if (unprefixed !== "/" && !/^\/(?:projects|writing)(?:\/[^.?#]*)?\/?$/.test(unprefixed)) return;
  const base = unprefixed.endsWith("/") ? unprefixed : `${unprefixed}/`;
  const requested = url.searchParams.get("lang");
  const explicit = requested === "en" || requested === "zh" ? requested : null;
  let saved = null;
  try { saved = window.localStorage.getItem(storageKey); } catch { /* Storage is optional. */ }
  const language = explicit ?? (chinesePath ? "zh" : saved === "zh" ? "zh" : "en");
  try { window.localStorage.setItem(storageKey, language); } catch { /* The URL remains authoritative. */ }
  url.pathname = language === "zh" ? `/zh${base}` : base;
  if (explicit) url.searchParams.delete("lang");
  if (language === "en" && explicit === "en") url.searchParams.set("lang", "en");
  const target = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (target !== current) {
    window.location.replace(target);
    return;
  }
  // A bfcache restoration preserves the document language. Remember that language
  // without consulting a preference that a later history entry may have changed.
  window.addEventListener("pageshow", () => {
    try { window.localStorage.setItem(storageKey, language); } catch { /* Storage is optional. */ }
  });
}

export function languageBootstrapSource() {
  return `(${bootstrapLanguage.toString()})(${JSON.stringify(LANGUAGE_STORAGE_KEY)});`;
}

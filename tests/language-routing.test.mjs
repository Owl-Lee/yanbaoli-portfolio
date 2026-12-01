import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { LANGUAGE_STORAGE_KEY, languageBootstrapSource, languageFromPath, localizeHref, withoutLanguagePrefix } from "../lib/language.mjs";

function openDocument(href, savedLanguage = null, storageBlocked = false) {
  const location = new URL(href, "https://yanbaoli.me");
  const replacements = [];
  const listeners = new Map();
  const storage = new Map(savedLanguage ? [[LANGUAGE_STORAGE_KEY, savedLanguage]] : []);
  const window = {
    location: {
      href: location.href, pathname: location.pathname, search: location.search, hash: location.hash,
      replace(target) { replacements.push(target); },
    },
    localStorage: {
      getItem(key) { if (storageBlocked) throw new Error("blocked"); return storage.get(key) ?? null; },
      setItem(key, value) { if (storageBlocked) throw new Error("blocked"); storage.set(key, value); },
    },
    addEventListener(name, listener) { listeners.set(name, listener); },
  };
  // Locale bootstrap must not hide content or translate DOM during hydration.
  const document = new Proxy({}, { get() { throw new Error("Language bootstrap must not mutate document content."); } });
  vm.runInNewContext(languageBootstrapSource(), { window, document, URL });
  return { replacements, storage, listeners };
}

test("language links keep real page paths, deep links, assets and explicit English", () => {
  assert.equal(localizeHref("/projects/sona/?from=home#offline", "zh"), "/zh/projects/sona/?from=home#offline");
  assert.equal(localizeHref("/zh/writing/example/?from=home&lang=zh#decision", "en"), "/writing/example/?from=home&lang=en#decision");
  assert.equal(localizeHref("/#projects", "en"), "/?lang=en#projects");
  assert.equal(localizeHref("/zh/", "zh"), "/zh/");
  assert.equal(localizeHref("/writing/", "en", false), "/writing/");
  assert.equal(withoutLanguagePrefix("/zh/projects/sona/"), "/projects/sona/");
  assert.equal(languageFromPath("/zh/"), "zh");
  assert.equal(languageFromPath("/zh-not-a-language/"), "en");
  for (const href of ["/Yanbao-Li-Resume.pdf", "/projects/example.png", "#sources", "mailto:example@example.com", "https://example.com/", "//example.com/"]) {
    assert.equal(localizeHref(href, "zh"), href);
  }
});

test("legacy language URLs redirect once, preserving query values and anchors", () => {
  const first = openDocument("/writing/example/?from=archive&lang=zh#tradeoff", "en");
  assert.deepEqual(first.replacements, ["/zh/writing/example/?from=archive#tradeoff"]);
  const second = openDocument(first.replacements[0], first.storage.get(LANGUAGE_STORAGE_KEY));
  assert.deepEqual(second.replacements, []);
  assert.equal(second.storage.get(LANGUAGE_STORAGE_KEY), "zh");
  const english = openDocument("/zh/projects/sona/?lang=en&from=home#offline", "zh");
  assert.deepEqual(english.replacements, ["/projects/sona/?from=home&lang=en#offline"]);
  assert.deepEqual(openDocument(english.replacements[0], "zh", true).replacements, []);
});

test("canonical Chinese overrides saved English and explicit English overrides saved Chinese", () => {
  assert.deepEqual(openDocument("/zh/projects/sona/", "en").replacements, []);
  assert.deepEqual(openDocument("/projects/sona/?lang=en", "zh").replacements, []);
  assert.deepEqual(openDocument("/?lang=en", "zh", true).replacements, []);
  assert.deepEqual(openDocument("/zh/?lang=zh", "en").replacements, ["/zh/"]);
  assert.deepEqual(openDocument("/", "zh").replacements, ["/zh/"]);
  assert.deepEqual(openDocument("/", null, true).replacements, []);
  assert.deepEqual(openDocument("/zh/", null, true).replacements, []);
});

test("returning through browser history remembers the restored document, not a later preference", () => {
  const english = openDocument("/", null);
  english.storage.set(LANGUAGE_STORAGE_KEY, "zh");
  english.listeners.get("pageshow")();
  assert.equal(english.storage.get(LANGUAGE_STORAGE_KEY), "en");
  assert.deepEqual(openDocument("/", english.storage.get(LANGUAGE_STORAGE_KEY)).replacements, []);
  const chinese = openDocument("/zh/writing/", "en");
  chinese.storage.set(LANGUAGE_STORAGE_KEY, "en");
  chinese.listeners.get("pageshow")();
  assert.equal(chinese.storage.get(LANGUAGE_STORAGE_KEY), "zh");
});

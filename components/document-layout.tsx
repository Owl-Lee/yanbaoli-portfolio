import "@/app/globals.css";
import { LanguageProvider } from "@/components/language-provider";
import type { Language } from "@/content/types";
import { languageBootstrapSource } from "@/lib/language.mjs";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Noto+Serif+SC:wght@500;700&family=Noto+Sans+SC:wght@400;500;700&display=swap";

// Marks the document as script-enabled before first paint so reveal animations never hide content without JS.
const ENABLE_JS_STYLES = "document.documentElement.classList.add('js')";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Yanbao Li",
  alternateName: "Yan",
  url: "https://yanbaoli.me",
  image: "https://yanbaoli.me/yanbao-li-photo.jpg",
  jobTitle: "Information Systems Student",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Stony Brook University",
  },
  sameAs: [
    "https://github.com/Owl-Lee",
    "https://www.linkedin.com/in/yanbao-li-772a45377/",
  ],
  knowsAbout: [
    "Software Engineering",
    "Applied Artificial Intelligence",
    "Machine Learning",
    "Data and Optimization",
  ],
};

export default function DocumentLayout({
  children, language,
}: Readonly<{
  children: React.ReactNode;
  language: Language;
}>) {
  return (
    <html lang={language === "zh" ? "zh-CN" : "en"} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- Both App Router root layouts delegate their document head here; next/head belongs to the Pages Router. */}
      <head>
        <script data-language-compatibility dangerouslySetInnerHTML={{ __html: languageBootstrapSource() }} />
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; base-uri 'self'; object-src 'none'; img-src 'self' data:; font-src 'self' data: https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; form-action 'self'; upgrade-insecure-requests"
        />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
        <script dangerouslySetInnerHTML={{ __html: ENABLE_JS_STYLES }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <LanguageProvider initialLanguage={language}>{children}</LanguageProvider>
      </body>
    </html>
  );
}

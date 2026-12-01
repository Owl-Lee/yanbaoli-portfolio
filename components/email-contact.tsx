"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL } from "@/content/home";
import type { Language } from "@/content/types";

const labels = {
  en: {
    copy: "Copy email", copying: "Copying…", copied: "Copied",
    success: "Email copied to the clipboard.",
    failure: "Automatic copying was unavailable. You can copy the address below.",
    manual: "Select the address manually", address: "Email address",
    instruction: "Select the address, then press Ctrl+C or ⌘C. On a phone, touch and hold to copy.",
  },
  zh: {
    copy: "复制邮箱", copying: "正在复制…", copied: "已复制",
    success: "邮箱已复制到剪贴板。",
    failure: "未能自动复制，可以在下方手动复制邮箱。",
    manual: "手动选择邮箱", address: "邮箱地址",
    instruction: "选中邮箱后按 Ctrl+C 或 ⌘C；手机上可以长按复制。",
  },
};

export default function EmailContact({ language }: { language: Language }) {
  const t = labels[language];
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "failed">("idle");
  const [manualOpen, setManualOpen] = useState(false);
  const address = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (manualOpen) {
      address.current?.focus();
      address.current?.select();
    }
  }, [manualOpen]);

  async function copyEmail() {
    setStatus("copying");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(EMAIL);
      setStatus("copied");
    } catch {
      setStatus("failed");
      setManualOpen(true);
    }
  }

  return <div className="emailContact">
    <div className="contactEmail">
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <button className="copyButton" type="button" disabled={status === "copying"} onClick={copyEmail}>
        {status === "copying" ? t.copying : status === "copied" ? t.copied : t.copy}
      </button>
    </div>
    <p className="copyFeedback" role="status">{status === "copied" ? t.success : status === "failed" ? t.failure : ""}</p>
    <details className="manualCopy" open={manualOpen} onToggle={(event) => setManualOpen(event.currentTarget.open)}>
      <summary>{t.manual}</summary>
      <label htmlFor="contact-address">{t.address}</label>
      <input id="contact-address" ref={address} type="text" value={EMAIL} readOnly autoComplete="off" spellCheck={false} aria-describedby="copy-instruction" onFocus={(event) => event.currentTarget.select()} />
      <p id="copy-instruction">{t.instruction}</p>
    </details>
  </div>;
}

"use client";

import { useEffect, useState } from "react";

export function DemoClient() {
  const [snippet, setSnippet] = useState('<script src="/widget.js" defer></script>');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const origin = window.location.origin;
    setSnippet(`<script src="${origin}/widget.js" defer></script>`);
  }, []);

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="snippet">
      <code>{snippet}</code>
      <button type="button" onClick={copySnippet}>
        {copied ? "Copied" : "Copy script"}
      </button>
    </div>
  );
}

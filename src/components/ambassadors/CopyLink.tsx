"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-2">
      <p className="break-all rounded-[3px] border-2 border-ink bg-[color:var(--surface-muted)] px-3 py-2 text-sm">{url}</p>
      <button
        type="button"
        className="min-h-11 rounded-[3px] border-2 border-ink bg-white px-4 text-xs font-bold uppercase tracking-wide"
        onClick={() => {
          void navigator.clipboard.writeText(url).then(() => setCopied(true));
        }}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Client } from "@/site.config";

/**
 * A single logo tile with staged fallback:
 *   1. self-hosted /logos/<file>  →  2. live remote source  →  3. name wordmark
 * This guarantees a real logo shows on the live site even if the self-hosted
 * file hasn't been fetched yet, and never renders a broken image.
 */
function ClientLogo({ client }: { client: Client }) {
  const local = `/logos/${client.file}`;
  const [src, setSrc] = useState(local);
  const [failed, setFailed] = useState(false);

  // Dark chip so light/white brand logos (the norm for these sponsor assets) are
  // visible. Logos are normalized to a clean white silhouette so every logo shows
  // regardless of its original color - a consistent monochrome logo wall.
  const tile =
    "flex h-16 w-40 items-center justify-center rounded-xl border border-white/10 bg-ink px-5";

  if (failed) {
    return (
      <div className={tile}>
        <span className="text-center text-sm font-semibold tracking-tight text-white">
          {client.name}
        </span>
      </div>
    );
  }

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={client.name}
      loading="lazy"
      fetchPriority="low"
      decoding="async"
      className="max-h-8 w-auto max-w-[8rem] object-contain opacity-90 transition-opacity duration-200 [filter:brightness(0)_invert(1)] hover:opacity-100"
      onError={() => {
        // fall back to the remote source once, then to the wordmark.
        if (client.remote && src !== client.remote) setSrc(client.remote);
        else setFailed(true);
      }}
    />
  );

  return (
    <div className={tile}>
      {client.url ? (
        <a href={client.url} target="_blank" rel="noopener noreferrer" aria-label={client.name}>
          {img}
        </a>
      ) : (
        img
      )}
    </div>
  );
}

/** Revolving marquee of real client logos. Pauses on hover; static under reduced motion. */
export function ClientMarquee({
  clients,
}: {
  clients: Client[];
  onDark?: boolean;
}) {
  return (
    <div className="overflow-x-auto" role="region" aria-label="Client logos" tabIndex={0}>
      <ul className="flex w-max items-center gap-3 py-1">
        {clients.map((client) => (
          <li key={client.file}>
            <ClientLogo client={client} />
          </li>
        ))}
      </ul>
    </div>
  );
}

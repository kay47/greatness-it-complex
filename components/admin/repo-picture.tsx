"use client";

import { useState } from "react";
import type { Client, Snapshot } from "@/lib/admin/github";

type Props = { src: string; alt: string; client: Client; snapshot: Snapshot; className?: string };

/** Shows a picture from the live site, or from GitHub when the site has not updated yet. */
export function RepoPicture({ src, alt, client, snapshot, className = "object-cover" }: Props) {
  const [fallback, setFallback] = useState<{ for: string; url: string } | null>(null);

  async function loadFromGitHub() {
    if (fallback?.for === src) return;
    setFallback({ for: src, url: "" });
    const path = `public${src}`;
    const sha = snapshot.files[path];
    if (!sha) return;
    const url = await client.pictureUrl(sha, path).catch(() => "");
    setFallback({ for: src, url });
  }

  const shown = fallback?.for === src ? fallback.url : src;
  if (!shown) return <span className="grid size-full place-items-center text-sm text-muted">No preview</span>;
  // A plain image: these previews come from several places that Next.js cannot optimise.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={shown} alt={alt} loading="lazy" onError={loadFromGitHub} className={`size-full ${className}`} />;
}

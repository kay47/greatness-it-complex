"use client";

import { useState } from "react";
import { Picture } from "@/components/ui/picture";

export function Gallery({ images, alt, label }: { images: string[]; alt: string; label: string }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-tile bg-tile">
        <Picture src={images[active]} alt={alt} sizes="(min-width: 1024px) 50vw, 100vw" eager />
        {label && <span className="absolute left-4 top-4 rounded-full bg-orange px-4 py-1.5 font-semibold">{label}</span>}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className="relative block size-20 overflow-hidden rounded-field bg-tile ring-offset-2 aria-pressed:ring-2 aria-pressed:ring-navy"
              >
                <Picture src={src} alt="" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

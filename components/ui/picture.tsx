"use client";

import Image from "next/image";
import { useState } from "react";
import { readPicture } from "@/lib/picture-src";

type Props = { src: string; alt: string; sizes: string; className?: string; eager?: boolean };

/**
 * Fills its parent, which must be positioned and have a size. A blurred copy
 * shows first. Pictures further down the page then fade in; `eager` ones, at
 * the top, appear at once so that the page does not feel slower.
 */
export function Picture({ src: address, ...props }: Props) {
  return <Loading key={address} address={address} {...props} />;
}

function Loading({ address, alt, sizes, className = "object-cover", eager }: Omit<Props, "src"> & { address: string }) {
  const { src, blur } = readPicture(address);
  const [loaded, setLoaded] = useState(false);
  const contain = className.includes("object-contain");
  const blended = className.includes("mix-blend");
  const show = () => setLoaded(true);

  return (
    <>
      {blur && !eager && !blended && (
        <span
          aria-hidden="true"
          className={`blurred-copy absolute inset-0 overflow-hidden transition-opacity duration-500 ${className} ${loaded ? "opacity-0" : ""}`}
        >
          <span
            className="absolute inset-0 scale-110 bg-center bg-no-repeat blur-md"
            style={{ backgroundImage: `url(${blur})`, backgroundSize: contain ? "contain" : "cover" }}
          />
        </span>
      )}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={85}
        unoptimized={/\.svg(\?|$)/.test(src)}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        {...(eager && blur && !contain && { placeholder: "blur" as const, blurDataURL: blur })}
        onLoad={show}
        onError={show}
        className={`${className} ${eager ? "" : `fade-picture ${loaded ? "" : "opacity-0"}`}`}
      />
    </>
  );
}

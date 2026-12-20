"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const STAGGER = 70;

/**
 * Elements marked `data-reveal` fade up as they enter the screen, one after
 * another when several arrive together. Only elements that start below the
 * screen are hidden, so nothing flickers and the page works without scripts.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.transitionDelay = `${Math.min(i, 5) * STAGGER}ms`;
            el.classList.remove("reveal-hidden");
            observer.unobserve(el);
          });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    for (const el of waiting) {
      el.classList.add("reveal", "reveal-hidden");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of waiting) el.classList.remove("reveal-hidden");
    };
  }, [pathname]);

  return null;
}

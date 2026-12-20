"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Picture } from "@/components/ui/picture";
import { Pixels } from "@/components/ui/pixels";
import type { HeroSlide } from "@/lib/types";

function SlideImage({ slide, first, sizes, className }: { slide: HeroSlide; first: boolean; sizes: string; className?: string }) {
  const fit = className ?? "object-cover";
  if (!slide.mobileImage) return <Picture src={slide.image} alt={slide.imageAlt} sizes={sizes} eager={first} className={fit} />;
  return (
    <>
      <Picture src={slide.mobileImage} alt={slide.imageAlt} sizes="100vw" eager={first} className={`${fit} md:hidden`} />
      <Picture src={slide.image} alt={slide.imageAlt} sizes={sizes} eager={first} className={`${fit} hidden md:block`} />
    </>
  );
}

const textAlign = {
  left: "",
  center: "md:mx-auto md:text-center md:[&_.actions]:justify-center",
  right: "md:ml-auto",
};

function Slide({ slide, first }: { slide: HeroSlide; first: boolean }) {
  const dark = slide.layout === "background" || slide.theme === "navy";
  const Heading = first ? "h1" : "h2";
  const text = (
    <div className={`relative max-w-xl ${slide.layout === "background" ? textAlign[slide.align] : ""}`}>
      <Heading className="text-[clamp(2.25rem,1.3rem+3.9vw,4.25rem)] font-extrabold leading-[1.04]">{slide.headline}</Heading>
      {slide.description && (
        <p className={`mt-5 max-w-md text-lg ${dark ? "text-white/85" : "text-muted"}`}>{slide.description}</p>
      )}
      <div className="actions mt-7 flex flex-wrap gap-3">
        {slide.primaryLabel && slide.primaryHref && <Button href={slide.primaryHref}>{slide.primaryLabel}</Button>}
        {slide.secondaryLabel && slide.secondaryHref && (
          <Button href={slide.secondaryHref} variant={dark ? "ghost" : "outline"}>
            {slide.secondaryLabel}
          </Button>
        )}
      </div>
    </div>
  );

  if (slide.layout === "background") {
    return (
      <div className="relative flex h-full min-h-[520px] items-end bg-navy-deep text-white md:items-center">
        <SlideImage slide={slide} first={first} sizes="100vw" />
        <div className="absolute inset-0 bg-navy-deep" style={{ opacity: slide.overlay / 100 }} />
        <div className="shell pb-24 pt-16">{text}</div>
      </div>
    );
  }

  const flip = slide.align === "right";
  return (
    <div className={`relative h-full overflow-hidden ${dark ? "bg-navy text-white" : "bg-tile"}`}>
      {slide.layout === "circle" ? (
        // A picture in the flyer's orange ring, running off the corner of the screen.
        <div
          className={`relative h-[66vw] max-h-[340px] md:absolute md:inset-y-0 md:h-auto md:max-h-none md:w-1/2 ${flip ? "md:left-0" : "md:right-0"}`}
        >
          <div
            className={`absolute -top-[14vw] size-[80vw] max-h-[420px] max-w-[420px] md:top-1/2 md:size-[min(54vw,760px)] md:max-h-none md:max-w-none md:-translate-y-[54%] ${flip ? "-left-[10vw] md:-left-[5vw]" : "-right-[10vw] md:-right-[5vw]"}`}
          >
            <div className="absolute inset-0 overflow-hidden rounded-full border-[7px] border-orange bg-navy-deep md:border-[11px]">
              <SlideImage slide={slide} first={first} sizes="(min-width: 768px) 54vw, 80vw" />
            </div>
            <Pixels
              className={`absolute bottom-[2%] w-[24%] ${flip ? "right-0 -scale-x-100" : "left-0"}`}
              colors={{ a: "#ff8a00", b: "#ffffff", c: "#0b5bd3" }}
            />
          </div>
        </div>
      ) : (
        <div
          className={`relative h-[52vw] max-h-[340px] md:absolute md:inset-y-0 md:h-auto md:max-h-none md:w-[56%] ${flip ? "md:left-0" : "md:right-0"}`}
        >
          <SlideImage
            slide={slide}
            first={first}
            sizes="(min-width: 768px) 56vw, 100vw"
            className="object-contain object-bottom mix-blend-multiply md:object-center md:pr-6"
          />
        </div>
      )}
      <div className="shell relative flex items-center pb-24 pt-6 md:min-h-[clamp(480px,46vw,640px)] md:py-20">
        <div className={`md:w-[46%] ${flip ? "md:ml-auto" : ""}`}>{text}</div>
      </div>
    </div>
  );
}

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const touchX = useRef(0);
  const go = (index: number) => setActive((index + slides.length) % slides.length);
  const current = slides[active];
  const dark = current.layout === "background" || current.theme === "navy";
  const arrow = `grid size-11 place-items-center rounded-full border ${dark ? "border-white/40 text-white hover:bg-white/10" : "border-ink/25 hover:border-ink"}`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (slides.length > 1 && Math.abs(moved) > 50) go(active + (moved < 0 ? 1 : -1));
      }}
    >
      <div className="grid">
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            inert={i !== active}
            className={`col-start-1 row-start-1 min-w-0 ${i === active ? "" : "invisible"}`}
          >
            <Slide slide={slide} first={i === 0} />
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-5">
          <div className="shell flex items-center gap-2">
            <button type="button" aria-label="Previous slide" className={arrow} onClick={() => go(active - 1)}>
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" aria-label="Next slide" className={arrow} onClick={() => go(active + 1)}>
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
            <div className="ml-2 flex">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show slide ${i + 1}`}
                  aria-current={i === active}
                  onClick={() => go(i)}
                  className="group grid h-11 w-8 place-items-center"
                >
                  <span
                    className={`block size-2.5 ${i === active ? "bg-orange" : dark ? "bg-white/45 group-hover:bg-white" : "bg-ink/25 group-hover:bg-ink"}`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

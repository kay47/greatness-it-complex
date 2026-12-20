import { Fragment } from "react";
import { Hero } from "@/components/home/hero";
import { homeSections } from "@/components/home/sections";
import { getHeroSlides, getSections } from "@/lib/content";

export default function HomePage() {
  const slides = getHeroSlides();
  return (
    <>
      {slides.length > 0 ? <Hero slides={slides} /> : <h1 className="sr-only">Home</h1>}
      <div className="pt-12 sm:pt-16">
        {getSections().map((section, i) => {
          const render = homeSections[section.type];
          return <Fragment key={i}>{render?.(section)}</Fragment>;
        })}
      </div>
    </>
  );
}

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = { heading: string; text?: string; linkLabel?: string; href?: string };

export function SectionHeading({ heading, text, linkLabel, href }: Props) {
  if (!heading && !text) return null;
  return (
    <div data-reveal="" className="mb-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 sm:mb-5">
      <div>
        {heading && <h2 className="h-section">{heading}</h2>}
        {text && <p className="mt-1 max-w-xl text-muted">{text}</p>}
      </div>
      {linkLabel && href && (
        <Link
          href={href}
          className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-blue underline-offset-4 hover:underline"
        >
          {linkLabel}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </div>
  );
}

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = { heading: string; text?: string; linkLabel?: string; href?: string };

export function SectionHeading({ heading, text, linkLabel, href }: Props) {
  if (!heading && !text) return null;
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:mb-9">
      <div>
        {heading && <h2 className="h-section">{heading}</h2>}
        {text && <p className="mt-2 max-w-xl text-muted">{text}</p>}
      </div>
      {linkLabel && href && (
        <Link
          href={href}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-navy px-5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-blue"
        >
          {linkLabel}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </div>
  );
}

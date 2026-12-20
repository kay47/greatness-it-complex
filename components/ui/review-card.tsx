import { Star } from "lucide-react";
import { Picture } from "@/components/ui/picture";
import type { Testimonial } from "@/lib/types";

/** One customer review, on the homepage and on product pages. */
export function ReviewCard({ review: r }: { review: Testimonial }) {
  return (
    <figure className="flex h-full flex-col gap-5 rounded-tile bg-tile p-6">
      {r.rating !== null && (
        <p className="flex gap-0.5">
          <span className="sr-only">{r.rating} out of 5 stars</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} aria-hidden="true" className={`size-5 ${n <= r.rating! ? "fill-orange text-orange" : "text-muted"}`} />
          ))}
        </p>
      )}
      <blockquote className="whitespace-pre-line">“{r.quote}”</blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        {r.image && (
          <span className="relative size-12 shrink-0 overflow-hidden rounded-full">
            <Picture src={r.image} alt="" sizes="48px" />
          </span>
        )}
        <span>
          <span className="block font-semibold">{r.name}</span>
          {r.company && <span className="block text-sm text-muted">{r.company}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

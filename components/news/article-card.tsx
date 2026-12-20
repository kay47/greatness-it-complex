import Link from "next/link";
import { Picture } from "@/components/ui/picture";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export function ArticleCard({ article: a }: { article: Article }) {
  return (
    <Link href={`/news/${a.slug}`} className="group flex h-full flex-col">
      <span className="relative block aspect-[16/10] overflow-hidden rounded-tile bg-tile">
        <Picture src={a.image} alt={a.imageAlt} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
      </span>
      <span className="mt-3 flex flex-wrap justify-between gap-x-4 text-sm text-muted">
        <span>{a.category}</span>
        <time dateTime={a.date}>{formatDate(a.date)}</time>
      </span>
      <span className="mt-1.5 font-display text-lg font-bold leading-snug tracking-tight group-hover:text-blue">{a.title}</span>
      <span className="mt-1.5 text-sm text-muted">{a.summary}</span>
      <span className="mt-2 text-sm font-semibold text-blue underline-offset-4 group-hover:underline">Read article</span>
    </Link>
  );
}

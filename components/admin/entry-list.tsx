"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { OpenDoc } from "@/lib/admin/files";
import type { Client, Snapshot } from "@/lib/admin/github";
import { formatRange } from "@/lib/format";
import { priceRange, readPrice, readVersions } from "@/lib/options";
import type { Entry } from "@/lib/admin/types";
import { RepoPicture } from "./repo-picture";
import { Action, inputClass } from "./ui";

/** Says when a product has no price, so it is easy to see which ones still need it. */
function priceText({ entry, doc }: OpenDoc) {
  if (entry.name !== "products") return "";
  const range = priceRange({ price: readPrice(doc.price), versions: readVersions(doc.versions) });
  return range ? formatRange(range) : "no price yet";
}

type Props = {
  entry: Entry;
  docs: OpenDoc[];
  /** Category names by slug, for the line under each product. */
  categoryNames: Record<string, string>;
  client: Client;
  snapshot: Snapshot;
  onOpen: (path: string | null) => void;
};

export function EntryList({ entry, docs, categoryNames, client, snapshot, onOpen }: Props) {
  const [query, setQuery] = useState("");
  const hasPictures = entry.fields.some((f) => f.name === "image");
  const title = (d: OpenDoc) => String(d.doc[entry.primary] || d.path.split("/").pop());
  const details = (d: OpenDoc) =>
    [d.doc.company, categoryNames[String(d.doc.category)] ?? d.doc.category, d.doc.date, priceText(d)]
      .filter(Boolean)
      .join(", ");

  const rows = docs
    .filter((d) => `${title(d)} ${details(d)}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => {
      const [x, y] = [a.doc[entry.sort] ?? "", b.doc[entry.sort] ?? ""];
      const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return entry.descending ? -order : order;
    });

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Action variant="primary" onClick={() => onOpen(null)}>
          <Plus aria-hidden="true" className="size-5" /> {entry.createLabel}
        </Action>
        {docs.length > 5 && (
          <input
            type="search"
            aria-label={`Search ${entry.label}`}
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${inputClass} max-w-xs rounded-full`}
          />
        )}
      </div>
      {rows.length > 0 ? (
        <ul className="mt-5 divide-y divide-line overflow-hidden rounded-tile bg-white">
          {rows.map((d) => (
            <li key={d.path}>
              <button type="button" onClick={() => onOpen(d.path)} className="flex w-full items-center gap-4 p-3 text-left hover:bg-tile sm:px-5">
                {hasPictures && (
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-field bg-tile">
                    {Boolean(d.doc.image) && (
                      <RepoPicture src={String(d.doc.image)} alt="" client={client} snapshot={snapshot} />
                    )}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title(d)}</span>
                  <span className="block truncate text-sm text-muted">{details(d)}</span>
                </span>
                {d.doc.visible === false && <span className="shrink-0 rounded-full bg-line px-3 py-1 text-sm">Hidden</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-tile bg-white p-8 text-center text-muted">
          {query ? "Nothing matches that search." : "Nothing here yet. Use the button above to add the first one."}
        </p>
      )}
    </>
  );
}

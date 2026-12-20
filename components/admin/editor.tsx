"use client";

import { useRef, useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { blankDoc, newPath, type OpenDoc, serialiseFile, slugify, tidy, updateReferences, validate } from "@/lib/admin/files";
import type { Change, Client, Snapshot } from "@/lib/admin/github";
import type { Doc, Entry } from "@/lib/admin/types";
import { type FieldContext, Fields } from "./fields";
import { Action, Notice } from "./ui";

type Props = {
  entry: Entry;
  path: string | null;
  docs: OpenDoc[];
  snapshot: Snapshot;
  client: Client;
  onDirty: () => void;
  onClose?: () => void;
  onSave: (message: string, changes: Change[], path: string) => Promise<boolean>;
  onDeleted: (message: string, changes: Change[]) => Promise<boolean>;
};

export function Editor({ entry, path, docs, snapshot, client, onDirty, onClose, onSave, onDeleted }: Props) {
  const original = docs.find((d) => d.path === path)?.doc;
  // Fields that an older file does not have yet get their blank value.
  const [doc, setDoc] = useState<Doc>(() => ({ ...blankDoc(entry.fields), ...original }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState<Record<string, { base64: string; url: string }>>({});
  const [slugEdited, setSlugEdited] = useState(Boolean(original));
  const form = useRef<HTMLFormElement>(null);
  const hasSlug = entry.fields.some((f) => f.name === "slug");
  const name = String(doc[entry.primary] || entry.label);

  function change(field: string, value: unknown) {
    onDirty();
    if (field === "slug") setSlugEdited(true);
    setDoc((current) => {
      const next = { ...current, [field]: value };
      // The web address follows the name until the person edits it.
      if (hasSlug && !slugEdited && field === entry.primary) next.slug = slugify(value);
      return next;
    });
  }

  function fail(message: string) {
    setProblem(message);
    setBusy(false);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const clean = tidy(entry.fields, doc);
    const found = validate(entry.fields, clean);
    const target = path ?? newPath(entry, clean);
    if (hasSlug && docs.some((d) => d.entry === entry && d.path !== path && d.doc.slug === clean.slug))
      found.slug ??= "Another item already uses this. Choose a different one.";
    setErrors(found);
    if (Object.keys(found).length) {
      setProblem("Some details need fixing. They are marked below.");
      // Wait for the messages to appear, open any closed section, then go to the first one.
      requestAnimationFrame(() => {
        const bad = form.current?.querySelectorAll<HTMLElement>("[data-error]") ?? [];
        bad.forEach((el) => {
          for (let up = el.closest("details"); up; up = up.parentElement?.closest("details") ?? null) up.open = true;
        });
        bad[0]?.scrollIntoView({ block: "center" });
      });
      return;
    }
    if (!path && snapshot.files[target]) return fail("An item with this name already exists. Change the name or web address.");

    setBusy(true);
    setProblem("");
    const text = serialiseFile(clean, entry.ext);
    const changes: Change[] = [{ path: target, text }];
    if (original?.slug && original.slug !== clean.slug)
      for (const d of updateReferences(docs, entry.name, String(original.slug), String(clean.slug)).changed)
        if (d.path !== target) changes.push({ path: d.path, text: serialiseFile(d.doc, d.entry.ext) });
    // Pictures that were added and then taken out again are not uploaded.
    for (const [src, { base64 }] of Object.entries(uploads))
      if (text.includes(src)) changes.push({ path: `public${src}`, base64 });
    await onSave(`${path ? "Update" : "Add"} ${entry.label.toLowerCase()}${entry.type === "collection" ? `: ${name}` : ""}`, changes, target);
    setBusy(false);
  }

  async function remove() {
    if (!path || !original) return;
    const { changed, blocked } = updateReferences(docs, entry.name, String(original.slug ?? ""), null);
    if (hasSlug && blocked.length) {
      const names = blocked.map((b) => String(b.doc[b.entry.primary])).join(", ");
      return fail(`This is still used by: ${names}. Move or delete those first, or hide this instead.`);
    }
    if (!window.confirm(`Delete ${name}? To keep it but take it off the website, turn off “Show on website” instead.`)) return;
    setBusy(true);
    const changes: Change[] = [{ path, remove: true }];
    if (hasSlug) for (const d of changed) changes.push({ path: d.path, text: serialiseFile(d.doc, d.entry.ext) });
    await onDeleted(`Delete ${entry.label.toLowerCase()}: ${name}`, changes);
    setBusy(false);
  }

  const context: FieldContext = {
    docs,
    snapshot,
    client,
    errors,
    uploads,
    addUpload: (src, upload) => setUploads((all) => ({ ...all, [src]: upload })),
  };

  return (
    <form ref={form} noValidate onSubmit={save} className="mt-4">
      {onClose && (
        <button type="button" onClick={onClose} className="mb-3 inline-flex min-h-11 items-center gap-2 font-semibold text-blue hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to the list
        </button>
      )}
      <div className="space-y-6 rounded-tile bg-white p-5 sm:p-8">
        <Fields fields={entry.fields} doc={doc} prefix="" context={context} onChange={change} />
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 mt-5 border-t border-line bg-tile px-4 py-4">
        {problem && (
          <div className="mb-3">
            <Notice kind="bad">{problem}</Notice>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Action type="submit" variant="primary" disabled={busy}>
            {busy ? "Saving" : "Save"}
          </Action>
          {path && entry.type === "collection" && (
            <Action onClick={remove} disabled={busy} className="ml-auto">
              <Trash2 aria-hidden="true" className="size-4" /> Delete
            </Action>
          )}
        </div>
      </div>
    </form>
  );
}

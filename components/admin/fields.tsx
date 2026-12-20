"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Bold, Heading2, LinkIcon, List, Plus, X } from "lucide-react";
import { blankDoc, type OpenDoc, slugify } from "@/lib/admin/files";
import type { Client, Snapshot } from "@/lib/admin/github";
import { preparePicture } from "@/lib/admin/picture";
import type { Doc, Field } from "@/lib/admin/types";
import { renderMarkdown } from "@/lib/markdown";
import { RepoPicture } from "./repo-picture";
import { Action, errorText, iconButtonClass, inputClass } from "./ui";

export type FieldContext = {
  docs: OpenDoc[];
  snapshot: Snapshot;
  client: Client;
  errors: Record<string, string>;
  uploads: Record<string, { base64: string; url: string }>;
  addUpload: (src: string, upload: { base64: string; url: string }) => void;
};
type ControlProps = { field: Field; value: unknown; at: string; context: FieldContext; onChange: (value: unknown) => void };

export function Fields(props: {
  fields: Field[];
  doc: Doc;
  prefix: string;
  context: FieldContext;
  onChange: (name: string, value: unknown) => void;
}) {
  return props.fields.map((field) => (
    <FieldRow
      key={field.name}
      field={field}
      value={props.doc[field.name]}
      at={props.prefix + field.name}
      context={props.context}
      onChange={(value) => props.onChange(field.name, value)}
    />
  ));
}

function ErrorLine({ at, context }: { at: string; context: FieldContext }) {
  const message = context.errors[at];
  if (!message) return null;
  return (
    <p id={`${at}-error`} data-error="" className="mt-1.5 font-medium text-[#b42318]">
      {message}
    </p>
  );
}

function FieldRow(props: ControlProps) {
  const { field, value, at, context, onChange } = props;
  const help = field.description && (
    <span id={`${at}-help`} className="mt-0.5 block text-sm font-normal text-muted">
      {field.description}
    </span>
  );

  if (field.type === "boolean") {
    return (
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-5 shrink-0 accent-navy" />
        <span className="font-medium">
          {field.label}
          {help}
        </span>
      </label>
    );
  }

  // One control gets a real label; groups of controls get a legend.
  if (field.list || field.type === "object" || field.type === "image") {
    return (
      <fieldset>
        <legend className="mb-2 font-medium">
          {field.label}
          {help}
        </legend>
        {field.type === "object" && !field.list ? (
          <div className="space-y-5 border-l-4 border-line pl-4 sm:pl-6">
            <Fields
              fields={field.fields ?? []}
              doc={(value ?? {}) as Doc}
              prefix={`${at}.`}
              context={context}
              onChange={(name, v) => onChange({ ...(value as Doc), [name]: v })}
            />
          </div>
        ) : field.type === "image" ? (
          <Pictures {...props} />
        ) : (
          <ListControl {...props} />
        )}
        <ErrorLine at={at} context={context} />
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={at} className="mb-1.5 block font-medium">
        {field.label}
        {help}
      </label>
      <Single {...props} />
      <ErrorLine at={at} context={context} />
    </div>
  );
}

function Single({ field, value, at, context, onChange }: ControlProps) {
  const error = context.errors[at];
  const common = {
    id: at,
    className: inputClass,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": [field.description && `${at}-help`, error && `${at}-error`].filter(Boolean).join(" ") || undefined,
  };
  const text = String(value ?? "");

  if (field.type === "rich-text") return <RichText common={common} text={text} onChange={onChange} />;
  if (field.type === "text") return <textarea {...common} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />;
  if (field.type === "select" || field.type === "reference") {
    const choices = field.choices ?? referenceChoices(field, context);
    return (
      <select {...common} value={text} onChange={(e) => onChange(e.target.value)}>
        {!choices.some((c) => c.value === text) && <option value={text}>{text ? `${text} (no longer exists)` : "Choose one"}</option>}
        {text && !field.required && field.default === undefined && <option value="">None</option>}
        {choices.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    );
  }
  if (field.type === "number")
    return (
      <input
        {...common}
        type="number"
        step="any"
        min={field.minValue}
        max={field.maxValue}
        value={text}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      />
    );
  if (field.name === "swatch")
    return (
      <input
        {...common}
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(text) ? text : "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="block h-11 w-24 rounded-field border border-[#8d99b3] bg-white p-1"
      />
    );
  return <input {...common} type={field.type === "date" ? "date" : "text"} value={text} onChange={(e) => onChange(e.target.value)} />;
}

function referenceChoices(field: Field, context: FieldContext) {
  return context.docs
    .filter((d) => d.entry.name === field.collection)
    .map((d) => ({ value: String(d.doc.slug), label: String(d.doc[d.entry.primary]) }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/* ---------- Lists ---------- */

function moved<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

function RowButtons(props: { label: string; index: number; items: unknown[]; onChange: (items: unknown[]) => void }) {
  const { label, index, items, onChange } = props;
  return (
    <span className="flex shrink-0">
      <button type="button" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onChange(moved(items, index, index - 1))} className={iconButtonClass}>
        <ArrowUp aria-hidden="true" className="size-4" />
      </button>
      <button
        type="button"
        aria-label={`Move ${label} down`}
        disabled={index === items.length - 1}
        onClick={() => onChange(moved(items, index, index + 1))}
        className={iconButtonClass}
      >
        <ArrowDown aria-hidden="true" className="size-4" />
      </button>
      <button type="button" aria-label={`Remove ${label}`} onClick={() => onChange(items.filter((_, i) => i !== index))} className={iconButtonClass}>
        <X aria-hidden="true" className="size-4" />
      </button>
    </span>
  );
}

function ListControl({ field, value, at, context, onChange }: ControlProps) {
  const items = (value ?? []) as unknown[];
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const full = Boolean(field.max && items.length >= field.max);
  // Positions change when rows move, so close the open one.
  const reorder = (next: unknown[]) => {
    setOpenIndex(null);
    onChange(next);
  };

  if (field.type === "reference") {
    const choices = referenceChoices(field, context);
    return (
      <div>
        <ul className="divide-y divide-line rounded-field border border-line empty:hidden">
          {items.map((item, i) => {
            const label = choices.find((c) => c.value === item)?.label ?? `${String(item)} (no longer exists)`;
            return (
              <li key={String(item)} className="flex items-center justify-between gap-3 py-1 pl-4 pr-1">
                {label}
                <RowButtons label={label} index={i} items={items} onChange={reorder} />
              </li>
            );
          })}
        </ul>
        <select
          aria-label={`Add to ${field.label}`}
          value=""
          disabled={full}
          onChange={(e) => e.target.value && onChange([...items, e.target.value])}
          className={`${inputClass} mt-2`}
        >
          <option value="">Add one</option>
          {choices
            .filter((c) => !items.includes(c.value))
            .map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
        </select>
      </div>
    );
  }

  const title = (item: unknown, i: number) => {
    const filled = (field.summary ?? "{index}").replace(/\{(?:fields\.)?(\w+)\}/g, (_, key: string) => {
      if (key === "index") return String(i + 1);
      const inner = field.fields?.find((f) => f.name === key);
      const raw = String((item as Doc)[key] ?? "");
      return inner?.choices?.find((c) => c.value === raw)?.label ?? raw;
    });
    return filled.replace(/^\d+\.\s*$/, "").trim() || `Item ${i + 1}`;
  };

  return (
    <div>
      <ul className="space-y-2">
        {items.map((item, i) => {
          const set = (next: unknown) => onChange(items.map((old, n) => (n === i ? next : old)));
          if (field.type !== "object")
            return (
              <li key={i}>
                <span className="flex items-center gap-1">
                  <input
                    aria-label={`${field.label} ${i + 1}`}
                    value={String(item ?? "")}
                    onChange={(e) => set(e.target.value)}
                    className={inputClass}
                  />
                  <RowButtons label={`row ${i + 1}`} index={i} items={items} onChange={reorder} />
                </span>
                <ErrorLine at={`${at}.${i}`} context={context} />
              </li>
            );
          const label = title(item, i);
          return (
            <li key={i} className="relative rounded-field border border-line bg-tile">
              <details open={openIndex === i} onToggle={(e) => e.target === e.currentTarget && e.currentTarget.open && setOpenIndex(i)}>
                <summary className="py-2.5 pl-4 pr-32 font-medium">
                  {label}
                  {(item as Doc).visible === false && <span className="ml-2 font-normal text-muted">(hidden)</span>}
                </summary>
                <div className="space-y-5 border-t border-line bg-white p-4 sm:p-5">
                  <Fields
                    fields={field.fields ?? []}
                    doc={item as Doc}
                    prefix={`${at}.${i}.`}
                    context={context}
                    onChange={(name, v) => set({ ...(item as Doc), [name]: v })}
                  />
                </div>
              </details>
              <span className="absolute right-1 top-0.5">
                <RowButtons label={label} index={i} items={items} onChange={reorder} />
              </span>
            </li>
          );
        })}
      </ul>
      <Action
        disabled={full}
        onClick={() => {
          onChange([...items, field.type === "object" ? blankDoc(field.fields ?? []) : ""]);
          setOpenIndex(items.length);
        }}
        className="mt-3"
      >
        <Plus aria-hidden="true" className="size-4" /> Add
      </Action>
    </div>
  );
}

/* ---------- Pictures ---------- */

function Pictures({ field, value, context, onChange }: ControlProps) {
  const items = (field.list ? ((value ?? []) as string[]) : [value as string]).filter(Boolean);
  const [browsing, setBrowsing] = useState(false);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const { uploads, client, snapshot } = context;
  const full = Boolean(field.list && field.max && items.length >= field.max);

  const add = (sources: string[]) =>
    onChange(field.list ? [...new Set([...items, ...sources])].slice(0, field.max) : sources[0]);

  async function upload(files: File[]) {
    setBusy(true);
    setProblem("");
    const added: string[] = [];
    try {
      for (const f of field.list ? files : files.slice(0, 1)) {
        const picture = await preparePicture(f);
        const name = slugify(f.name.replace(/\.[^.]+$/, "")) || "picture";
        // The short code stops two pictures with the same name replacing each other.
        const src = `/media/${field.folder ?? "general"}/${name}-${crypto.randomUUID().slice(0, 6)}.${picture.ext}`;
        context.addUpload(src, picture);
        added.push(src);
      }
    } catch (error) {
      setProblem(errorText(error));
    }
    if (added.length) add(added);
    setBusy(false);
  }

  const preview = (src: string, className: string) =>
    uploads[src] ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={uploads[src].url} alt="" className={`size-full ${className}`} />
    ) : (
      <RepoPicture src={src} alt="" client={client} snapshot={snapshot} className={className} />
    );
  const library = browsing
    ? Object.keys(snapshot.files)
        .filter((p) => /^public\/media\/.*\.(jpe?g|png|webp|gif|avif|svg)$/i.test(p))
        .map((p) => p.slice("public".length))
    : [];

  return (
    <div>
      <ul className="flex flex-wrap gap-3 empty:hidden">
        {items.map((src, i) => (
          <li key={src}>
            <span className="block h-32 w-40 overflow-hidden rounded-field border border-line bg-tile">{preview(src, "object-contain")}</span>
            {field.list ? (
              <RowButtons label={`picture ${i + 1}`} index={i} items={items} onChange={onChange} />
            ) : (
              <button type="button" onClick={() => onChange("")} className="min-h-10 font-semibold text-blue hover:underline">
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          ref={file}
          type="file"
          accept="image/*"
          multiple={field.list}
          hidden
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            void upload(files);
          }}
        />
        <Action disabled={busy || full} onClick={() => file.current?.click()}>
          {busy ? "Preparing picture" : field.list ? "Upload pictures" : items.length ? "Upload a different picture" : "Upload a picture"}
        </Action>
        <Action disabled={full} aria-expanded={browsing} onClick={() => setBrowsing(!browsing)}>
          {browsing ? "Close the picture library" : "Choose from the library"}
        </Action>
      </div>
      {problem && <p className="mt-2 font-medium text-[#b42318]">{problem}</p>}
      {browsing && (
        <ul className="mt-3 grid max-h-96 grid-cols-3 gap-2 overflow-y-auto rounded-field border border-line p-3 sm:grid-cols-5">
          {library.map((src) => (
            <li key={src}>
              <button
                type="button"
                title={src.split("/").pop()}
                aria-label={`Use ${src.split("/").pop()}`}
                onClick={() => {
                  add([src]);
                  if (!field.list) setBrowsing(false);
                }}
                className="block aspect-square w-full overflow-hidden rounded-field bg-tile hover:ring-2 hover:ring-blue"
              >
                {preview(src, "object-contain")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Formatted text ---------- */

const tools = [
  { label: "Heading", Icon: Heading2, before: "## ", after: "", placeholder: "Heading", wholeLine: true },
  { label: "Bold", Icon: Bold, before: "**", after: "**", placeholder: "bold text", wholeLine: false },
  { label: "Bullet list", Icon: List, before: "- ", after: "", placeholder: "List item", wholeLine: true },
  { label: "Link", Icon: LinkIcon, before: "[", after: "](https://)", placeholder: "link text", wholeLine: false },
];

function RichText(props: { common: React.TextareaHTMLAttributes<HTMLTextAreaElement>; text: string; onChange: (value: string) => void }) {
  const { common, text, onChange } = props;
  const area = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  function apply({ before, after, placeholder, wholeLine }: (typeof tools)[number]) {
    const el = area.current;
    if (!el) return;
    const start = wholeLine ? text.lastIndexOf("\n", el.selectionStart - 1) + 1 : el.selectionStart;
    const end = el.selectionEnd;
    const chosen = text.slice(start, end) || placeholder;
    const middle = wholeLine
      ? chosen
          .split("\n")
          .map((line) => before + line)
          .join("\n")
      : before + chosen + after;
    onChange(text.slice(0, start) + middle + text.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + middle.length - after.length);
    });
  }

  return (
    <div className="rounded-field border border-[#8d99b3]">
      <div className="flex items-center border-b border-line bg-tile px-1.5 py-1">
        {tools.map((tool) => (
          <button
            key={tool.label}
            type="button"
            aria-label={tool.label}
            title={tool.label}
            disabled={preview}
            onClick={() => apply(tool)}
            className={iconButtonClass}
          >
            <tool.Icon aria-hidden="true" className="size-[18px]" />
          </button>
        ))}
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
          className="ml-auto min-h-10 px-3 font-semibold text-blue hover:underline"
        >
          {preview ? "Edit" : "Preview"}
        </button>
      </div>
      {preview ? (
        <div className="prose min-h-48 p-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />
      ) : (
        <textarea
          {...common}
          ref={area}
          rows={12}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full rounded-b-field bg-white p-4"
        />
      )}
    </div>
  );
}

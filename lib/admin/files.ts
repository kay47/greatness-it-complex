import { CORE_SCHEMA, dump, load } from "js-yaml";
import type { Doc, Entry, Field } from "./types";

export function slugify(value: unknown): string {
  return String(value ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ---------- Reading and writing files ---------- */

export function parseFile(text: string, ext: Entry["ext"]): Doc {
  if (ext === ".json") return JSON.parse(text) as Doc;
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return { body: text.trim() };
  // CORE_SCHEMA keeps dates as plain text.
  return { ...(load(match[1], { schema: CORE_SCHEMA }) as Doc), body: match[2].trim() };
}

export function serialiseFile(doc: Doc, ext: Entry["ext"]): string {
  if (ext === ".json") return JSON.stringify(doc, null, 2) + "\n";
  const { body, ...data } = doc;
  return `---\n${dump(data, { schema: CORE_SCHEMA, lineWidth: -1 })}---\n\n${String(body ?? "").trim()}\n`;
}

export const belongsTo = (entry: Entry, path: string) =>
  entry.type === "file" ? path === entry.path : path.startsWith(entry.path + "/") && path.endsWith(entry.ext);

/** Fills a filename template such as "{fields.category}/{fields.slug}.json". */
export function newPath(entry: Entry, doc: Doc): string {
  const name = entry.filename.replace(/\{(?:fields\.)?(\w+)\}/g, (_, key: string) => slugify(doc[key]) || "untitled");
  return `${entry.path}/${name}`;
}

/* ---------- Blank values and validation ---------- */

export function blank(field: Field): unknown {
  if (field.list) return [];
  if (field.type === "object") return blankDoc(field.fields ?? []);
  if (field.default !== undefined) return field.default;
  if (field.type === "boolean") return false;
  if (field.type === "number") return null;
  return "";
}
export const blankDoc = (fields: Field[]): Doc => Object.fromEntries(fields.map((f) => [f.name, blank(f)]));

const isEmpty = (value: unknown) =>
  value === undefined || value === null || (typeof value === "string" && !value.trim()) || (Array.isArray(value) && !value.length);

/** Returns messages keyed by position, such as "slides.0.headline". */
export function validate(fields: Field[], doc: Doc, prefix = ""): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const key = prefix + field.name;
    const value = doc[field.name];
    if (isEmpty(value)) {
      if (field.required) errors[key] = `${field.label} is needed.`;
      continue;
    }
    if (field.list && field.max && (value as unknown[]).length > field.max) errors[key] = `Use ${field.max} or fewer.`;
    const items = field.list ? (value as unknown[]) : [value];
    items.forEach((item, i) => {
      const at = field.list ? `${key}.${i}` : key;
      if (field.type === "object") {
        Object.assign(errors, validate(field.fields ?? [], item as Doc, `${at}.`));
        return;
      }
      if (isEmpty(item)) return;
      if (field.pattern && !new RegExp(field.pattern.regex).test(String(item))) errors[at] = field.pattern.message + ".";
      if (field.maxlength && String(item).length > field.maxlength) errors[at] = `Keep this under ${field.maxlength} characters.`;
      if (field.type === "number") {
        const number = Number(item);
        if (Number.isNaN(number)) errors[at] = "Enter a number.";
        else if (field.minValue !== undefined && number < field.minValue) errors[at] = `Enter ${field.minValue} or more.`;
        else if (field.maxValue !== undefined && number > field.maxValue) errors[at] = `Enter ${field.maxValue} or less.`;
      }
    });
  }
  return errors;
}

/** Removes empty rows from simple lists and spaces around short text. */
export function tidy(fields: Field[], doc: Doc): Doc {
  const out: Doc = { ...doc };
  for (const field of fields) {
    const clean = (value: unknown) => {
      if (field.type === "object") return tidy(field.fields ?? [], (value ?? {}) as Doc);
      return typeof value === "string" && field.type === "string" ? value.trim() : value;
    };
    const value = out[field.name];
    if (value === undefined) continue;
    out[field.name] = field.list
      ? ((value ?? []) as unknown[]).map(clean).filter((v) => field.type === "object" || !isEmpty(v))
      : clean(value);
  }
  return out;
}

/* ---------- Links between files ---------- */

export type OpenDoc = { path: string; entry: Entry; doc: Doc };

/**
 * Updates every reference to an item whose slug changed, or drops references to
 * a deleted one (`to` is null). `blocked` lists files that cannot lose the link,
 * such as products in a category that is being deleted.
 */
export function updateReferences(docs: OpenDoc[], collection: string, from: string, to: string | null) {
  const changed: OpenDoc[] = [];
  const blocked: OpenDoc[] = [];
  for (const item of docs) {
    let touched = false;
    let stuck = false;
    const walk = (fields: Field[], doc: Doc): Doc => {
      const out: Doc = { ...doc };
      for (const field of fields) {
        const value = doc[field.name];
        if (field.type === "object" && value) {
          out[field.name] = field.list
            ? (value as Doc[]).map((v) => walk(field.fields ?? [], v))
            : walk(field.fields ?? [], value as Doc);
        }
        if (field.type !== "reference" || field.collection !== collection) continue;
        if (field.list && Array.isArray(value) && value.includes(from)) {
          touched = true;
          out[field.name] = value.flatMap((v) => (v === from ? (to ?? []) : [v]));
        } else if (!field.list && value === from) {
          touched = true;
          if (to === null && field.required) stuck = true;
          out[field.name] = to ?? "";
        }
      }
      return out;
    };
    const doc = walk(item.entry.fields, item.doc);
    if (stuck) blocked.push(item);
    else if (touched) changed.push({ ...item, doc });
  }
  return { changed, blocked };
}

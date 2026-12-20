import fs from "node:fs";
import path from "node:path";
import { load } from "js-yaml";
import type { Entry, Field, FieldType, Group, Repo, SealedUser } from "./types";

// Runs at build time. The admin forms come from .pages.yml, so /admin and
// Pages CMS always offer the same fields.

type Raw = Record<string, unknown>;

function toField(raw: Raw, components: Record<string, Raw>): Field {
  const merged: Raw = raw.component ? { ...components[raw.component as string], ...raw } : raw;
  const options = (merged.options ?? {}) as Raw;
  const type = merged.type as FieldType;
  const list = merged.list as boolean | { max?: number; collapsible?: { summary?: string } } | undefined;
  const multiple = options.multiple as boolean | { max?: number } | undefined;
  const pattern = merged.pattern as string | { regex: string; message: string } | undefined;
  return {
    name: merged.name as string,
    label: (merged.label as string) ?? (merged.name as string),
    type,
    description: merged.description as string | undefined,
    required: merged.required === true,
    default: merged.default,
    list: Boolean(list || multiple),
    max: (typeof list === "object" && list.max) || (typeof multiple === "object" && multiple.max) || undefined,
    summary: typeof list === "object" ? list.collapsible?.summary : undefined,
    pattern: typeof pattern === "string" ? { regex: pattern, message: "This is not in the right format" } : pattern,
    maxlength: options.maxlength as number | undefined,
    minValue: options.min as number | undefined,
    maxValue: options.max as number | undefined,
    choices: (options.values as (string | { value: string; label: string })[] | undefined)?.map((v) =>
      typeof v === "string" ? { value: v, label: v } : v,
    ),
    collection: options.collection as string | undefined,
    folder: options.path as string | undefined,
    fields: (merged.fields as Raw[] | undefined)?.map((f) => toField(f, components)),
  };
}

function toEntry(raw: Raw, components: Record<string, Raw>): Entry {
  const view = (raw.view ?? {}) as Raw;
  const sort = (view.default ?? {}) as Raw;
  const filename = (raw.filename as string) ?? "";
  const primary = (view.primary as string) ?? "title";
  return {
    name: raw.name as string,
    label: raw.label as string,
    type: raw.type as Entry["type"],
    path: raw.path as string,
    ext: (filename || (raw.path as string)).endsWith(".md") ? ".md" : ".json",
    fields: (raw.fields as Raw[]).map((f) => toField(f, components)),
    filename,
    primary,
    createLabel: ((raw.create as Raw | undefined)?.label as string) ?? "Add",
    sort: (sort.sort as string) ?? primary,
    descending: sort.order === "desc",
  };
}

const read = (file: string) => fs.readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8");

export function getAdminGroups(): Group[] {
  const config = load(read(".pages.yml")) as { components: Record<string, Raw>; content: Raw[] };
  return config.content.map((item) => ({
    label: item.label as string,
    entries: (item.type === "group" ? (item.items as Raw[]) : [item]).map((e) => toEntry(e, config.components)),
  }));
}

export const getAdminRepo = () => JSON.parse(read("admin/settings.json")) as Repo;
export const getAdminUsers = () => (JSON.parse(read("admin/users.json")) as { users: SealedUser[] }).users;

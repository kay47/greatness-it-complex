// The shape of .pages.yml after its shared components have been filled in.

export type FieldType =
  | "string"
  | "text"
  | "rich-text"
  | "number"
  | "boolean"
  | "date"
  | "select"
  | "reference"
  | "image"
  | "object";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  description?: string;
  required?: boolean;
  default?: unknown;
  /** The value is a list: either a repeated field, or several pictures or references. */
  list?: boolean;
  max?: number;
  summary?: string;
  pattern?: { regex: string; message: string };
  maxlength?: number;
  minValue?: number;
  maxValue?: number;
  choices?: { value: string; label: string }[];
  collection?: string;
  folder?: string;
  fields?: Field[];
};

export type Entry = {
  name: string;
  label: string;
  type: "file" | "collection";
  path: string;
  ext: ".json" | ".md";
  fields: Field[];
  /** Collections only. */
  filename: string;
  primary: string;
  createLabel: string;
  sort: string;
  descending: boolean;
};

export type Group = { label: string; entries: Entry[] };
export type Doc = Record<string, unknown>;
export type Repo = { owner: string; repo: string; branch: string };
export type SealedUser = { username: string; salt: string; iv: string; data: string; iterations: number };

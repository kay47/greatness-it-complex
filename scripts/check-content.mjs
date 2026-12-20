// Checks that the CMS configuration and the content files agree:
// every content key has a CMS field, every CMS field exists in the content,
// and every picture, category and product that is referenced exists.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import * as yaml from "js-yaml";

const config = yaml.load(fs.readFileSync(".pages.yml", "utf8"));
const problems = [];
const entries = {};

const resolve = (field) => (field.component ? { ...config.components[field.component], ...field } : field);

function compare(value, fields, where) {
  const known = new Map(fields.map((f) => [f.name, resolve(f)]));
  for (const key of Object.keys(value)) if (!known.has(key)) problems.push(`${where}: "${key}" has no CMS field`);
  for (const [name, field] of known) {
    if (!(name in value)) {
      problems.push(`${where}: CMS field "${name}" is missing`);
      continue;
    }
    const items = [value[name]].flat().filter((v) => v !== null && v !== "");
    if (field.required && !items.length) problems.push(`${where}: "${name}" is required`);
    for (const item of items) {
      if (field.type === "object") compare(item, field.fields, `${where} > ${name}`);
      if (field.type === "image" && !fs.existsSync(path.join("public", item)))
        problems.push(`${where}: picture not found: ${item}`);
      if (field.type === "select" && !field.options.values.some((v) => (v.value ?? v) === item))
        problems.push(`${where}: "${item}" is not a choice for "${name}"`);
      const pattern = field.pattern?.regex ?? field.pattern;
      if (pattern && !new RegExp(pattern).test(item)) problems.push(`${where}: "${name}" fails its pattern: ${item}`);
      if (field.options?.maxlength && item.length > field.options.maxlength)
        problems.push(`${where}: "${name}" is longer than ${field.options.maxlength}`);
      if (field.type === "reference") entries.references = [...(entries.references ?? []), [field, item, where]];
    }
  }
}

const read = (file) => {
  const text = fs.readFileSync(file, "utf8");
  if (file.endsWith(".json")) return JSON.parse(text);
  const { data, content } = matter(text);
  return { ...data, body: content };
};

const names = new Set();
const covered = new Set();
(function walk(items) {
  for (const item of items) {
    if (names.has(item.name)) problems.push(`.pages.yml: duplicate name "${item.name}"`);
    names.add(item.name);
    if (item.type === "group") {
      walk(item.items);
      continue;
    }
    const files =
      item.type === "file"
        ? [item.path]
        : fs
            .readdirSync(item.path, { recursive: true })
            .filter((f) => /\.(json|md)$/.test(f))
            .map((f) => path.join(item.path, f));
    entries[item.name] = files.map((file) => {
      covered.add(path.normalize(file));
      const value = read(file);
      compare(value, item.fields, file);
      return value;
    });
  }
})(config.content);

for (const [field, item, where] of entries.references ?? [])
  if (!entries[field.options.collection].some((e) => e.slug === item)) problems.push(`${where}: "${item}" does not exist`);

for (const file of fs.readdirSync("content", { recursive: true }).map((f) => path.join("content", f)))
  if (/\.(json|md)$/.test(file) && !covered.has(path.normalize(file))) problems.push(`${file}: not editable in the CMS`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Content and CMS agree: ${covered.size} files checked.`);

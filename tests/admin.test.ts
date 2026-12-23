import assert from "node:assert/strict";
import { test } from "node:test";
import { passwordProblem, seal, unseal } from "../lib/admin/crypto.ts";
import { blankDoc, newPath, parseFile, serialiseFile, tidy, updateReferences, validate } from "../lib/admin/files.ts";
import { createClient } from "../lib/admin/github.ts";
import type { Entry, Field } from "../lib/admin/types.ts";

const field = (name: string, extra: Partial<Field> = {}): Field => ({ name, label: name, type: "string", ...extra });
const entry = (extra: Partial<Entry>): Entry => ({
  name: "products",
  label: "Products",
  type: "collection",
  path: "content/products",
  ext: ".json",
  fields: [],
  filename: "{fields.category}/{fields.slug}.json",
  primary: "name",
  createLabel: "Add",
  sort: "name",
  descending: false,
  ...extra,
});

test("markdown files survive a round trip", () => {
  const text = '---\ntitle: "A: B"\ndate: "2026-12-20"\nvisible: true\nseoTitle: ""\n---\n\n## Hello\n\nText --- with dashes\n';
  const doc = parseFile(text, ".md");
  assert.deepEqual(doc, { title: "A: B", date: "2026-12-20", visible: true, seoTitle: "", body: "## Hello\n\nText --- with dashes" });
  assert.deepEqual(parseFile(serialiseFile(doc, ".md"), ".md"), doc);
});

test("unquoted dates stay as text", () => {
  assert.equal(parseFile("---\ndate: 2026-12-20\n---\nx", ".md").date, "2026-12-20");
});

test("new files follow the CMS filename template and stay inside their folder", () => {
  assert.equal(newPath(entry({}), { category: "laptops", slug: "hp-840" }), "content/products/laptops/hp-840.json");
  assert.equal(newPath(entry({}), { category: "../../x", slug: "A B" }), "content/products/x/a-b.json");
});

test("validation finds problems inside lists", () => {
  const fields = [
    field("slides", { type: "object", list: true, fields: [field("headline", { required: true })] }),
    field("slug", { pattern: { regex: "^[a-z]+$", message: "Letters only" } }),
    field("price", { type: "number", minValue: 0 }),
  ];
  const errors = validate(fields, { slides: [{ headline: "ok" }, { headline: " " }], slug: "A1", price: -1 });
  assert.deepEqual(Object.keys(errors).sort(), ["price", "slides.1.headline", "slug"]);
  assert.deepEqual(validate(fields, { slides: [], slug: "", price: null }), {});
});

test("blank entries use CMS defaults, and tidy drops empty rows", () => {
  const fields = [field("visible", { type: "boolean", default: true }), field("tags", { list: true })];
  assert.deepEqual(blankDoc(fields), { visible: true, tags: [] });
  assert.deepEqual(tidy(fields, { visible: true, tags: [" a ", ""], other: 1 }), { visible: true, tags: ["a"], other: 1 });
});

test("references follow a renamed item and protect a required one", () => {
  const product = entry({ fields: [field("category", { type: "reference", collection: "categories", required: true })] });
  const featured = entry({
    name: "featured",
    fields: [field("products", { type: "reference", collection: "products", list: true })],
  });
  const docs = [
    { path: "p", entry: product, doc: { category: "laptops" } },
    { path: "f", entry: featured, doc: { products: ["a", "b"] } },
  ];
  assert.deepEqual(updateReferences(docs, "categories", "laptops", "pcs").changed[0].doc, { category: "pcs" });
  assert.equal(updateReferences(docs, "categories", "laptops", null).blocked.length, 1);
  assert.deepEqual(updateReferences(docs, "products", "a", null).changed[0].doc, { products: ["b"] });
});

test("only the right password unlocks the key", async () => {
  const user = await seal(" Ama ", "three random words", "secret-key");
  assert.equal(user.username, "ama");
  assert.ok(!JSON.stringify(user).includes("secret-key"));
  assert.equal(await unseal(user, "three random words"), "secret-key");
  assert.equal(await unseal(user, "three random word"), null);
  assert.equal(await unseal({ ...user, username: "kofi" }, "three random words"), null);
});

test("a new password is checked", () => {
  assert.equal(passwordProblem("ama", "four random words here", "four random words here"), "");
  assert.match(passwordProblem("ama", "short", "short"), /at least 12/);
  assert.match(passwordProblem("ama", "Ama likes phones", "Ama likes phones"), /username/);
  assert.match(passwordProblem("ama", "four random words here", "four random words"), /do not match/);
});

/** A tiny stand-in for the parts of GitHub that the admin uses. */
function fakeGitHub(files: Record<string, string>) {
  const state = { head: "c1", files, commits: 0, refused: 0 };
  const real = globalThis.fetch;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const path = url.replace("https://api.github.com/repos/o/r", "");
    const body = init.body ? JSON.parse(init.body as string) : null;
    const ok = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });
    if (path.startsWith("/git/ref/")) return ok({ object: { sha: state.head } });
    if (path.startsWith("/git/trees/"))
      return ok({ tree: Object.entries(state.files).map(([p, t]) => ({ path: p, type: "blob", sha: "s" + t })) });
    if (path === "/git/trees") return ok({ sha: JSON.stringify(body.tree) });
    if (path === "/git/commits") return ok({ sha: "new:" + body.tree });
    if (path.startsWith("/git/refs/")) {
      if (state.refused-- > 0) return ok({}, 422);
      for (const c of JSON.parse(body.sha.slice(4))) {
        if (c.sha === null) delete state.files[c.path];
        else state.files[c.path] = c.content;
      }
      state.head = `c${++state.commits + 1}`;
      return ok({});
    }
    const oids = [...body.query.matchAll(/(f\d+): object\(oid: "s([^"]*)"/g)];
    return ok({ data: { repository: Object.fromEntries(oids.map((m) => [m[1], { text: m[2] }])) } });
  }) as typeof fetch;
  return { state, restore: () => (globalThis.fetch = real) };
}

test("saving commits changes, retries a race and refuses to overwrite others", async () => {
  const { state, restore } = fakeGitHub({ "content/a.json": "1", "content/b.json": "2", "app/page.tsx": "x" });
  try {
    const client = createClient({ owner: "o", repo: "r", branch: "main" }, "t");
    const first = await client.read();
    assert.deepEqual(first.texts, { "content/a.json": "1", "content/b.json": "2" });

    state.refused = 1;
    const second = await client.commit(first, "m", [{ path: "content/a.json", text: "9" }, { path: "content/b.json", remove: true }]);
    assert.deepEqual(second.texts, { "content/a.json": "9" });

    // Someone edits another file: saving still works. Then the same file: it must not.
    state.files["content/c.json"] = "3";
    state.head = "other";
    const third = await client.commit(second, "m", [{ path: "content/a.json", text: "10" }]);
    assert.equal(third.texts["content/c.json"], "3");
    state.files["content/a.json"] = "theirs";
    state.head = "other2";
    await assert.rejects(client.commit(third, "m", [{ path: "content/a.json", text: "11" }]), /Someone else changed/);
    assert.equal(state.files["content/a.json"], "theirs");
  } finally {
    restore();
  }
});

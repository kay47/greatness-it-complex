"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, LogOut, Menu, RefreshCw, X } from "lucide-react";
import { belongsTo, type OpenDoc, parseFile } from "@/lib/admin/files";
import { type Change, createClient, type Snapshot } from "@/lib/admin/github";
import type { Entry, Group, Repo } from "@/lib/admin/types";
import type { Session } from "./admin-app";
import { Editor } from "./editor";
import { EntryList } from "./entry-list";
import { MyPassword } from "./my-password";
import { Orders } from "./orders";
import { Action, errorText, iconButtonClass, Notice } from "./ui";
import { Users } from "./users";

type Props = {
  business: string;
  groups: Group[];
  repo: Repo;
  session: Session;
  firstSnapshot: Snapshot | null;
  onSignOut: () => void;
};
const TITLES = { orders: "Orders", users: "Users", password: "My password" };
/** `path` is null for a new item and undefined while a list is open. */
type View = { entry: Entry | "users" | "password" | "orders"; path?: string | null };

export function Workspace({ business, groups, repo, session, firstSnapshot, onSignOut }: Props) {
  const client = useMemo(() => createClient(repo, session.token), [repo, session.token]);
  const [snapshot, setSnapshot] = useState(firstSnapshot);
  const [view, setView] = useState<View>({ entry: "orders" });
  const [dirty, setDirty] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "good" | "bad"; text: string } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setSnapshot(await client.read(snapshot ?? undefined));
      setNotice((n) => (n?.kind === "bad" ? null : n));
    } catch (error) {
      setNotice({ kind: "bad", text: errorText(error) });
    }
    setLoading(false);
  }, [client, snapshot]);

  // Read on arrival, and again when the person returns to this tab, so changes
  // made in Pages CMS appear here. Never while there is unsaved work.
  useEffect(() => {
    if (!snapshot) {
      const timer = setTimeout(refresh, 0);
      return () => clearTimeout(timer);
    }
    if (dirty) return;
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [snapshot, dirty, refresh]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const { docs, unreadable } = useMemo(() => {
    const entries = groups.flatMap((g) => g.entries);
    const docs: OpenDoc[] = [];
    const unreadable: string[] = [];
    for (const [path, text] of Object.entries(snapshot?.texts ?? {})) {
      const entry = entries.find((e) => belongsTo(e, path));
      if (!entry) continue;
      try {
        docs.push({ path, entry, doc: parseFile(text, entry.ext) });
      } catch {
        unreadable.push(path);
      }
    }
    return { docs, unreadable };
  }, [groups, snapshot]);

  function open(next: View) {
    if (dirty && !window.confirm("Leave without saving your changes?")) return;
    setDirty(false);
    setNotice(null);
    setMenuOpen(false);
    setView(next);
    window.scrollTo(0, 0);
  }

  /** Commits, then shows the result. Returns false when nothing was saved. */
  async function save(message: string, changes: Change[], next?: View, done = "Saved. The website updates in a minute or two."): Promise<boolean> {
    if (!snapshot) return false;
    setNotice(null);
    try {
      setSnapshot(await client.commit(snapshot, message, changes));
    } catch (error) {
      setNotice({ kind: "bad", text: errorText(error) });
      return false;
    }
    setDirty(false);
    if (next) setView(next);
    setNotice({ kind: "good", text: done });
    window.scrollTo(0, 0);
    return true;
  }

  const { entry, path } = view;
  const filePath = typeof entry !== "string" && entry.type === "file" ? entry.path : path;
  const current = docs.find((d) => d.path === filePath);

  let content: React.ReactNode;
  if (entry === "orders") {
    content = <Orders token={session.token} business={business} />;
  } else if (!snapshot) {
    content = loading || !notice ? <p className="text-muted">Loading your content</p> : <Action onClick={refresh}>Try again</Action>;
  } else if (entry === "users") {
    content = <Users key={snapshot.head} snapshot={snapshot} token={session.token} save={save} />;
  } else if (entry === "password") {
    content = (
      <MyPassword
        key={snapshot.head}
        snapshot={snapshot}
        username={session.name}
        save={(message, changes) => save(message, changes, undefined, "Password changed. Use the new one the next time you sign in.")}
      />
    );
  } else if (entry.type === "collection" && path === undefined) {
    content = (
      <EntryList
        entry={entry}
        docs={docs.filter((d) => d.entry === entry)}
        categoryNames={Object.fromEntries(
          docs.filter((d) => d.entry.name === "categories").map((d) => [String(d.doc.slug), String(d.doc.name)]),
        )}
        client={client}
        snapshot={snapshot}
        onOpen={(next) => open({ entry, path: next })}
      />
    );
  } else if (filePath && !current) {
    content = <p>This item no longer exists. Choose another from the menu.</p>;
  } else {
    content = (
      <Editor
        key={`${filePath ?? "new"}:${filePath ? snapshot.files[filePath] : entry.name}`}
        entry={entry}
        path={filePath ?? null}
        docs={docs}
        snapshot={snapshot}
        client={client}
        onDirty={() => setDirty(true)}
        onClose={entry.type === "collection" ? () => open({ entry }) : undefined}
        onSave={(message, changes, savedPath) => save(message, changes, { entry, path: savedPath })}
        onDeleted={(message, changes) => save(message, changes, { entry })}
      />
    );
  }

  const navButton = (target: View["entry"], label: string) => (
    <button
      key={label}
      type="button"
      aria-current={entry === target ? "page" : undefined}
      onClick={() => open({ entry: target })}
      className="block min-h-10 w-full rounded-field px-3 py-1.5 text-left hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-navy"
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-dvh bg-tile lg:grid lg:grid-cols-[270px_1fr]">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-navy-deep px-4 py-2 text-white lg:hidden">
        <span className="font-display font-bold">{business}</span>
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid size-11 place-items-center"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>

      <div className={`bg-navy-deep text-white ${menuOpen ? "block" : "hidden"} lg:block`}>
        <div className="px-4 pb-10 pt-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:pt-7">
          <p className="hidden px-3 font-display text-lg font-extrabold lg:block">{business}</p>
          <nav aria-label="Admin" className="lg:mt-5">
            {navButton("orders", "Orders")}
            {groups.map((group) =>
              group.entries.length === 1 && group.entries[0].label === group.label ? (
                navButton(group.entries[0], group.label)
              ) : (
                <section key={group.label} className="my-4">
                  <h2 className="px-3 pb-1 font-sans text-sm font-normal tracking-normal text-white/70">{group.label}</h2>
                  {group.entries.map((e) => navButton(e, e.label))}
                </section>
              ),
            )}
            {session.owner ? navButton("users", "Users") : navButton("password", "My password")}
          </nav>
          <div className="mt-6 border-t border-white/20 pt-4">
            <a href="/" target="_blank" rel="noopener" className="flex min-h-10 items-center gap-2 px-3 hover:underline">
              <ExternalLink aria-hidden="true" className="size-4" /> View website
            </a>
            <button
              type="button"
              onClick={() => (!dirty || window.confirm("Sign out without saving your changes?")) && onSignOut()}
              className="flex min-h-10 items-center gap-2 px-3 hover:underline"
            >
              <LogOut aria-hidden="true" className="size-4" /> Sign out {session.name}
            </button>
          </div>
        </div>
      </div>

      <main className="min-w-0 px-4 py-6 sm:px-8 lg:px-12 lg:py-9">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-bold">{typeof entry === "string" ? TITLES[entry] : entry.label}</h1>
            {entry !== "orders" && (
              <button
                type="button"
                aria-label="Check for changes"
                title="Check for changes"
                disabled={loading || dirty}
                onClick={refresh}
                className={iconButtonClass}
              >
                <RefreshCw aria-hidden="true" className={`size-5 ${loading ? "animate-spin" : ""}`} />
              </button>
            )}
          </div>
          <div className="my-5 space-y-3 empty:hidden">
            {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}
            {unreadable.length > 0 && (
              <Notice kind="bad">These files are damaged and cannot be edited here: {unreadable.join(", ")}</Notice>
            )}
          </div>
          {content}
        </div>
      </main>
    </div>
  );
}

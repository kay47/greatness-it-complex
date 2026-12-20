"use client";

import { useState } from "react";
import Link from "next/link";
import type { Session } from "./admin-app";
import { normaliseUsername, unseal } from "@/lib/admin/crypto";
import { createClient, fetchUsers, type Snapshot } from "@/lib/admin/github";
import type { Repo, SealedUser } from "@/lib/admin/types";
import { Action, errorText, inputClass, Notice } from "./ui";

type Props = {
  business: string;
  repo: Repo;
  builtUsers: SealedUser[];
  onSignIn: (session: Session, snapshot: Snapshot, remember: boolean) => void;
};

export function SignIn({ business, repo, builtUsers, onSignIn }: Props) {
  const [withKey, setWithKey] = useState(builtUsers.length === 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    setBusy(true);
    setError("");
    try {
      let session: Session;
      if (withKey) {
        const token = text("key").trim();
        if (!token) throw new Error("Paste your GitHub key.");
        session = { token, name: "Owner", owner: true };
      } else {
        const name = normaliseUsername(text("username"));
        const users = (await fetchUsers(repo)) ?? builtUsers;
        const user = users.find((u) => u.username === name);
        const token = user && (await unseal(user, text("password")));
        if (!token) throw new Error("That username and password do not match.");
        session = { token, name, owner: false };
      }
      const snapshot = await createClient(repo, session.token).read();
      onSignIn(session, snapshot, data.get("remember") === "on");
    } catch (problem) {
      setError(errorText(problem));
      setBusy(false);
    }
  }

  return (
    <main className="min-h-dvh bg-tile px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-lg">
        <p className="font-display text-xl font-extrabold text-navy">{business}</p>
        <div className="mt-5 rounded-tile bg-white p-6 sm:p-9">
          <h1 className="text-3xl font-bold">{withKey ? "Owner sign-in" : "Sign in"}</h1>
          <form key={String(withKey)} onSubmit={submit} className="mt-6 space-y-5">
            {withKey ? (
              <label className="block">
                <span className="mb-1.5 block font-medium">GitHub key</span>
                <input name="key" type="password" autoComplete="off" spellCheck={false} className={inputClass} />
              </label>
            ) : (
              <>
                <label className="block">
                  <span className="mb-1.5 block font-medium">Username</span>
                  <input name="username" autoComplete="username" autoCapitalize="none" required className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-medium">Password</span>
                  <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
                </label>
              </>
            )}
            <label className="flex items-start gap-3">
              <input name="remember" type="checkbox" className="mt-1 size-5 shrink-0 accent-navy" />
              <span>
                Keep me signed in
                <span className="block text-sm text-muted">Only on your own phone or computer.</span>
              </span>
            </label>
            {error && <Notice kind="bad">{error}</Notice>}
            <Action type="submit" variant="navy" disabled={busy} className="w-full">
              {busy ? "Signing in" : "Sign in"}
            </Action>
          </form>
          <button
            type="button"
            onClick={() => {
              setWithKey(!withKey);
              setError("");
            }}
            className="mt-4 min-h-11 font-semibold text-blue underline-offset-4 hover:underline"
          >
            {withKey ? "Use a username and password" : "I am the owner, use a GitHub key"}
          </button>
          {withKey && (
            <details className="mt-3 border-t border-line pt-4">
              <summary className="font-semibold">How to get a GitHub key</summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5">
                <li>
                  <a
                    href="https://github.com/settings/personal-access-tokens/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue underline underline-offset-4"
                  >
                    Open the new key page on GitHub
                  </a>{" "}
                  and sign in as {repo.owner}.
                </li>
                <li>Name it Shop admin and choose when it expires.</li>
                <li>
                  Under Repository access, choose Only select repositories, then {repo.repo}.
                </li>
                <li>Under Permissions, add Contents and set it to Read and write.</li>
                <li>Generate the key, copy it and paste it above.</li>
              </ol>
              <p className="mt-3 text-sm text-muted">
                Once you are in, open Users to make a username and password for each person at the shop.
              </p>
            </details>
          )}
        </div>
        <Link href="/" className="mt-5 inline-block min-h-11 font-semibold text-blue hover:underline">
          Back to the website
        </Link>
      </div>
    </main>
  );
}

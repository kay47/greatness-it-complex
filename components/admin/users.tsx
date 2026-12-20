"use client";

import { useState } from "react";
import { MIN_PASSWORD, normaliseUsername, seal } from "@/lib/admin/crypto";
import { type Change, type Snapshot, USERS_FILE } from "@/lib/admin/github";
import type { SealedUser } from "@/lib/admin/types";
import { Action, inputClass, Notice } from "./ui";

type Props = { snapshot: Snapshot; token: string; save: (message: string, changes: Change[]) => Promise<boolean> };

export function Users({ snapshot, token, save }: Props) {
  const users = (JSON.parse(snapshot.texts[USERS_FILE] ?? '{"users":[]}') as { users: SealedUser[] }).users;
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const exists = users.some((u) => u.username === normaliseUsername(name));

  const write = (next: SealedUser[], message: string) =>
    save(message, [{ path: USERS_FILE, text: JSON.stringify({ users: next }, null, 2) + "\n" }]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));
    const username = normaliseUsername(name);
    if (!/^[a-z0-9._-]{2,30}$/.test(username))
      return setProblem("Use 2 to 30 letters or numbers for the username, with no spaces.");
    if (password.length < MIN_PASSWORD) return setProblem(`Use at least ${MIN_PASSWORD} characters for the password.`);
    if (password.toLowerCase().includes(username)) return setProblem("Do not put the username in the password.");
    if (password !== data.get("again")) return setProblem("The two passwords do not match.");
    setProblem("");
    setBusy(true);
    const user = await seal(username, password, token);
    await write([...users.filter((u) => u.username !== username), user], exists ? "Change an admin password" : "Add an admin user");
    setBusy(false);
  }

  async function remove(username: string) {
    if (!window.confirm(`Remove ${username}? They will not be able to sign in again.`)) return;
    setBusy(true);
    await write(users.filter((u) => u.username !== username), "Remove an admin user");
    setBusy(false);
  }

  return (
    <div className="mt-5 space-y-6">
      {users.length > 0 && (
        <ul className="divide-y divide-line rounded-tile bg-white">
          {users.map((u) => (
            <li key={u.username} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span className="font-semibold">{u.username}</span>
              <span className="flex gap-4 font-semibold text-blue">
                <button type="button" onClick={() => setName(u.username)} className="min-h-10 hover:underline">
                  Change password
                </button>
                <button type="button" disabled={busy} onClick={() => remove(u.username)} className="min-h-10 hover:underline">
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="space-y-5 rounded-tile bg-white p-5 sm:p-8">
        <h2 className="text-xl font-bold">{exists ? `Change the password for ${normaliseUsername(name)}` : "Add a user"}</h2>
        <label className="block max-w-sm">
          <span className="mb-1.5 block font-medium">Username</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" autoCapitalize="none" required className={inputClass} />
        </label>
        <label className="block max-w-sm">
          <span className="mb-1.5 block font-medium">Password</span>
          <input name="password" type="password" autoComplete="new-password" required className={inputClass} />
          <span className="mt-1 block text-sm text-muted">
            At least {MIN_PASSWORD} characters. Four random words are strong and easy to remember.
          </span>
        </label>
        <label className="block max-w-sm">
          <span className="mb-1.5 block font-medium">Password again</span>
          <input name="again" type="password" autoComplete="new-password" required className={inputClass} />
        </label>
        {problem && <Notice kind="bad">{problem}</Notice>}
        <Action type="submit" variant="primary" disabled={busy}>
          {busy ? "Saving" : exists ? "Change password" : "Add user"}
        </Action>
      </form>
      <div className="rounded-tile bg-white p-5 sm:p-8">
        <h2 className="text-xl font-bold">If someone leaves or a password leaks</h2>
        <p className="mt-2 text-muted">
          Remove the user, then delete the shop’s key on GitHub and make a new one. Sign in with the new key and set everyone’s
          password again. Removing the user alone does not cancel a key they may have kept.
        </p>
      </div>
    </div>
  );
}

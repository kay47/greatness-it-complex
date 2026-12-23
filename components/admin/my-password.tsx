"use client";

import { useState } from "react";
import { MIN_PASSWORD, passwordProblem, seal, unseal } from "@/lib/admin/crypto";
import { type Change, type Snapshot, USERS_FILE } from "@/lib/admin/github";
import type { SealedUser } from "@/lib/admin/types";
import { Action, inputClass, Notice } from "./ui";

type Props = { snapshot: Snapshot; username: string; save: (message: string, changes: Change[]) => Promise<boolean> };

/** Lets someone who signed in with a username change their own password. */
export function MyPassword({ snapshot, username, save }: Props) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    const wrong =
      passwordProblem(username, text("password"), text("again")) ||
      (text("password") === text("current") ? "Choose a password that is different from the current one." : "");
    setProblem(wrong);
    if (wrong) return;
    setBusy(true);
    const { users } = JSON.parse(snapshot.texts[USERS_FILE] ?? '{"users":[]}') as { users: SealedUser[] };
    const user = users.find((u) => u.username === username);
    // The current password also proves this is the person who owns the account, not someone at an unlocked screen.
    const token = user && (await unseal(user, text("current")));
    if (token) {
      const changed = await seal(username, text("password"), token);
      const next = users.map((u) => (u.username === username ? changed : u));
      await save("Change an admin password", [{ path: USERS_FILE, text: JSON.stringify({ users: next }, null, 2) + "\n" }]);
    } else {
      setProblem(user ? "Your current password is not right." : "This username was removed. Ask the owner to add it again.");
    }
    setBusy(false);
  }

  return (
    <div className="mt-5 space-y-6">
      <form onSubmit={submit} className="space-y-5 rounded-tile bg-white p-5 sm:p-8">
        <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
        <label className="block max-w-sm">
          <span className="mb-1.5 block font-medium">Current password</span>
          <input name="current" type="password" autoComplete="current-password" required className={inputClass} />
        </label>
        <label className="block max-w-sm">
          <span className="mb-1.5 block font-medium">New password</span>
          <input name="password" type="password" autoComplete="new-password" required className={inputClass} />
          <span className="mt-1 block text-sm text-muted">
            At least {MIN_PASSWORD} characters. Four random words are strong and easy to remember.
          </span>
        </label>
        <label className="block max-w-sm">
          <span className="mb-1.5 block font-medium">New password again</span>
          <input name="again" type="password" autoComplete="new-password" required className={inputClass} />
        </label>
        {problem && <Notice kind="bad">{problem}</Notice>}
        <Action type="submit" variant="primary" disabled={busy}>
          {busy ? "Saving" : "Change password"}
        </Action>
      </form>
      <div className="rounded-tile bg-white p-5 sm:p-8">
        <h2 className="text-xl font-bold">If someone else knows your password</h2>
        <p className="mt-2 text-muted">
          Changing it here is not enough. Ask the owner to replace the shop’s GitHub key as well, because the old password can still
          open an older saved copy of the key.
        </p>
      </div>
    </div>
  );
}

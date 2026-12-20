"use client";

import { useState } from "react";
import type { Snapshot } from "@/lib/admin/github";
import type { Group, Repo, SealedUser } from "@/lib/admin/types";
import { SignIn } from "./sign-in";
import { Workspace } from "./workspace";

export type Session = { token: string; name: string; owner: boolean };
const STORAGE = "greatness-admin";

function savedSession(): Session | null {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE) ?? localStorage.getItem(STORAGE) ?? "null") as Session | null;
  } catch {
    return null;
  }
}

type Props = { business: string; groups: Group[]; repo: Repo; builtUsers: SealedUser[] };

export function AdminApp({ business, groups, repo, builtUsers }: Props) {
  const [session, setSession] = useState(savedSession);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  function signIn(next: Session, first: Snapshot, remember: boolean) {
    (remember ? localStorage : sessionStorage).setItem(STORAGE, JSON.stringify(next));
    setSnapshot(first);
    setSession(next);
  }
  function signOut() {
    sessionStorage.removeItem(STORAGE);
    localStorage.removeItem(STORAGE);
    setSnapshot(null);
    setSession(null);
  }

  if (!session) return <SignIn business={business} repo={repo} builtUsers={builtUsers} onSignIn={signIn} />;
  return (
    <Workspace business={business} groups={groups} repo={repo} session={session} firstSnapshot={snapshot} onSignOut={signOut} />
  );
}

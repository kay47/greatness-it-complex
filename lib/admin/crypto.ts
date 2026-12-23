import type { SealedUser } from "./types";

// A user's password unlocks a copy of the shop's GitHub key. The password is
// never stored or sent. admin/users.json is public, so passwords must be long
// enough that guessing them offline is not practical.

export const MIN_PASSWORD = 12;
const ITERATIONS = 600_000;
const encode = (text: string) => new TextEncoder().encode(text);
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
export const normaliseUsername = (name: string) => name.trim().toLowerCase();

/** What is wrong with a new password, or "" when it can be used. */
export function passwordProblem(username: string, password: string, again: string): string {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for the password.`;
  if (password.toLowerCase().includes(username)) return "Do not put the username in the password.";
  if (password !== again) return "The two passwords do not match.";
  return "";
}

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const base = await crypto.subtle.importKey("raw", encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function seal(name: string, password: string, token: string): Promise<SealedUser> {
  const username = normaliseUsername(name);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(password, salt, ITERATIONS);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encode(username) }, key, encode(token));
  return {
    username,
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(data)),
    iterations: ITERATIONS,
  };
}

/** Returns the GitHub key, or null when the password is wrong. */
export async function unseal(user: SealedUser, password: string): Promise<string | null> {
  try {
    const key = await keyFrom(password, fromBase64(user.salt), user.iterations);
    const data = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(user.iv), additionalData: encode(user.username) },
      key,
      fromBase64(user.data),
    );
    return new TextDecoder().decode(data);
  } catch {
    return null;
  }
}

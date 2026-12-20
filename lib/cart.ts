"use client";

import { useSyncExternalStore } from "react";
import { lineKey, MAX_QUANTITY, type OrderLine, readLines } from "./orders";

// The cart lives in the visitor's own browser until they send the order.

const KEY = "greatness-cart";
const NONE: OrderLine[] = [];
const listeners = new Set<() => void>();
let saved: string | null = null;
let lines = NONE;

function read(): OrderLine[] {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    return lines; // Storage is blocked: the cart lasts until the page closes.
  }
  if (text !== saved) {
    saved = text;
    try {
      lines = text ? readLines(JSON.parse(text)) : NONE;
    } catch {
      lines = NONE;
    }
  }
  return lines;
}

function write(next: OrderLine[]) {
  lines = next;
  saved = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, saved);
  } catch {
    // See read().
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => NONE);

/** What was added last on this page, for the message and the cart icon. */
type Added = { id: number; name: string; quantity: number };
let lastAdded: Added | null = null;
export const useLastAdded = () => useSyncExternalStore(subscribe, () => lastAdded, () => null);

export function addToCart(line: OrderLine, name: string) {
  lastAdded = { id: (lastAdded?.id ?? 0) + 1, name, quantity: line.quantity };
  // Choosing a size or colour replaces the same product added before it had any.
  const replaced = (l: OrderLine) =>
    l.slug === line.slug && ((!l.version && Boolean(line.version)) || (!l.colour && Boolean(line.colour)));
  write(readLines([...read().filter((l) => !replaced(l)), line]));
}

/** `key` comes from lineKey(). A quantity of 0 removes the line. */
export function setQuantity(key: string, quantity: number) {
  const next = Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity) || 0));
  write(read().flatMap((l) => (lineKey(l) !== key ? [l] : next ? [{ ...l, quantity: next }] : [])));
}
export const clearCart = () => write(NONE);

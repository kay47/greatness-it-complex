"use client";

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY, type OrderLine, readLines } from "./orders";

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

export function addToCart(slug: string, quantity = 1) {
  write(readLines([...read(), { slug, quantity }]));
}
/** A quantity of 0 removes the product. */
export function setQuantity(slug: string, quantity: number) {
  const next = Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity) || 0));
  write(read().flatMap((l) => (l.slug !== slug ? [l] : next ? [{ slug, quantity: next }] : [])));
}
export const clearCart = () => write(NONE);

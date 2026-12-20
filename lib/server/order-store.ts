import fs from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import type { Order } from "../orders.ts";

// Orders hold customers' names, phone numbers and addresses, and the GitHub
// repository is public, so they are never written to it. The live site keeps
// them in Netlify's private storage. On your own computer they are files in
// .data/orders, which Git ignores.

type Store = {
  /** Returns false when the key is already taken. */
  create(key: string, order: Order): Promise<boolean>;
  put(key: string, order: Order): Promise<void>;
  get(key: string): Promise<Order | null>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
};

const isMissing = (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT";

function fileStore(dir: string): Store {
  const file = (key: string) => path.join(/* turbopackIgnore: true */ dir, `${key}.json`);
  return {
    async create(key, order) {
      await fs.mkdir(dir, { recursive: true });
      try {
        await fs.writeFile(file(key), JSON.stringify(order, null, 2), { flag: "wx" });
        return true;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "EEXIST") return false;
        throw error;
      }
    },
    put: (key, order) => fs.writeFile(file(key), JSON.stringify(order, null, 2)),
    async get(key) {
      try {
        return JSON.parse(await fs.readFile(file(key), "utf8")) as Order;
      } catch (error) {
        if (isMissing(error)) return null;
        throw error;
      }
    },
    remove: (key) => fs.rm(file(key), { force: true }),
    async keys() {
      try {
        return (await fs.readdir(dir)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
      } catch (error) {
        if (isMissing(error)) return [];
        throw error;
      }
    },
  };
}

function netlifyStore(): Store {
  const store = getStore({ name: "orders", consistency: "strong" });
  return {
    create: async (key, order) => (await store.setJSON(key, order, { onlyIfNew: true })).modified,
    put: async (key, order) => void (await store.setJSON(key, order)),
    get: async (key) => (await store.get(key, { type: "json" })) as Order | null,
    remove: async (key) => void (await store.delete(key)),
    keys: async () => (await store.list()).blobs.map((b) => b.key),
  };
}

export function orderStore(): Store {
  if (process.env.NODE_ENV !== "production" || process.env.ORDERS_DIR)
    return fileStore(process.env.ORDERS_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "orders"));
  return netlifyStore();
}

const SHOWN = 300;

/** Newest first. Order numbers start with the date, so sorting them finds the newest. */
export async function listOrders(): Promise<{ orders: Order[]; older: number }> {
  const store = orderStore();
  const keys = (await store.keys()).sort().reverse();
  const orders = await Promise.all(keys.slice(0, SHOWN).map((key) => store.get(key)));
  return {
    orders: orders.filter((o) => o !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    older: Math.max(0, keys.length - SHOWN),
  };
}

import fs from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import type { Order } from "../orders.ts";

// Orders hold customers' names, phone numbers and addresses, and the GitHub
// repository is public, so they are never written to it. The live site keeps
// them in a private Redis database (Upstash, added in Vercel), or in Netlify's
// own storage when the site runs on Netlify without one. On your own computer
// they are files in .data/orders, which Git ignores.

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

/** The address and key that Vercel adds when an Upstash Redis database is connected. */
export function redisSettings(env: Record<string, string | undefined> = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

const PREFIX = "order:";

/** Talks to Upstash over HTTPS, so no extra package or open connection is needed. */
function redisStore({ url, token }: { url: string; token: string }): Store {
  async function send<T>(...command: (string | number)[]): Promise<T> {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
    });
    const reply = (await response.json().catch(() => ({}))) as { result?: T; error?: string };
    if (!response.ok || reply.error) throw new Error(`Redis ${command[0]} failed: ${reply.error ?? response.status}`);
    return reply.result as T;
  }
  const read = (text: string | null) => (text ? (JSON.parse(text) as Order) : null);
  return {
    create: async (key, order) => (await send<string | null>("SET", PREFIX + key, JSON.stringify(order), "NX")) === "OK",
    put: async (key, order) => void (await send("SET", PREFIX + key, JSON.stringify(order))),
    get: async (key) => read(await send<string | null>("GET", PREFIX + key)),
    remove: async (key) => void (await send("DEL", PREFIX + key)),
    async keys() {
      const found = new Set<string>();
      let cursor = "0";
      do {
        const [next, batch] = await send<[string, string[]]>("SCAN", cursor, "MATCH", PREFIX + "*", "COUNT", 1000);
        for (const k of batch) found.add(k.slice(PREFIX.length));
        cursor = next;
      } while (cursor !== "0");
      return [...found];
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
  const redis = redisSettings();
  if (redis) return redisStore(redis);
  if (process.env.NETLIFY) return netlifyStore();
  throw new Error("No order storage. Connect an Upstash Redis database to the project in Vercel, then deploy again.");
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

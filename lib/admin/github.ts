import type { Repo, SealedUser } from "./types";

const API = "https://api.github.com";
export const USERS_FILE = "admin/users.json";

/** What the repository held when it was last read. */
export type Snapshot = { head: string; files: Record<string, string>; texts: Record<string, string> };
export type Change = { path: string; text?: string; base64?: string; remove?: boolean };

export class AdminError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.status = status;
  }
}

/** Current users, without signing in. Returns null if GitHub cannot be reached. */
export async function fetchUsers({ owner, repo, branch }: Repo): Promise<SealedUser[] | null> {
  try {
    const response = await fetch(`${API}/repos/${owner}/${repo}/contents/${USERS_FILE}?ref=${encodeURIComponent(branch)}`, {
      headers: { Accept: "application/vnd.github.raw+json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return ((await response.json()) as { users: SealedUser[] }).users;
  } catch {
    return null;
  }
}

export function createClient({ owner, repo, branch }: Repo, token: string) {
  const base = `/repos/${owner}/${repo}`;

  async function request<T>(path: string, method = "GET", body?: object): Promise<T> {
    let response: Response;
    try {
      response = await fetch(API + path, {
        method,
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
        body: body && JSON.stringify(body),
      });
    } catch {
      throw new AdminError("GitHub could not be reached. Check your internet connection and try again.");
    }
    if (response.ok) return (await response.json()) as T;
    const { status } = response;
    if (status === 401) throw new AdminError("The shop’s GitHub key has expired or was deleted. The owner needs to make a new one.", status);
    if (status === 403 || status === 429)
      throw new AdminError("GitHub refused this. The key needs permission to read and write Contents, or too many requests were made. Wait a minute and try again.", status);
    if (status === 404) throw new AdminError("The key cannot open this repository. Check that it was given access to it.", status);
    throw new AdminError(`GitHub returned an error (${status}). Try again.`, status);
  }

  const readHead = async () =>
    (await request<{ object: { sha: string } }>(`${base}/git/ref/heads/${branch}`)).object.sha;

  async function readTree(commit: string) {
    const { tree } = await request<{ tree: { path: string; type: string; sha: string }[] }>(
      `${base}/git/trees/${commit}?recursive=1`,
    );
    return Object.fromEntries(tree.filter((t) => t.type === "blob").map((t) => [t.path, t.sha]));
  }

  /** Reads every content file. Files that have not changed since `previous` are reused. */
  async function read(previous?: Snapshot): Promise<Snapshot> {
    const head = await readHead();
    if (previous?.head === head) return previous;
    const files = await readTree(head);
    const wanted = Object.keys(files).filter((p) => p === USERS_FILE || /^content\/.*\.(json|md)$/.test(p));
    const texts: Record<string, string> = {};
    const missing: string[] = [];
    for (const path of wanted) {
      if (previous?.files[path] === files[path] && path in previous.texts) texts[path] = previous.texts[path];
      else missing.push(path);
    }
    for (let i = 0; i < missing.length; i += 50) {
      const batch = missing.slice(i, i + 50);
      const query = batch.map((p, n) => `f${n}: object(oid: "${files[p]}") { ... on Blob { text } }`).join("\n");
      const { data } = await request<{ data: { repository: Record<string, { text: string } | null> } }>("/graphql", "POST", {
        query: `query($owner: String!, $repo: String!) { repository(owner: $owner, name: $repo) { ${query} } }`,
        variables: { owner, repo },
      });
      batch.forEach((p, n) => (texts[p] = data.repository[`f${n}`]?.text ?? ""));
    }
    return { head, files, texts };
  }

  /**
   * Saves all changes as one commit. Refuses to overwrite a file that someone
   * else, including a person using Pages CMS, changed after `snapshot` was read.
   */
  async function commit(snapshot: Snapshot, message: string, changes: Change[]): Promise<Snapshot> {
    const blobs = new Map<string, string>();
    for (const c of changes) {
      if (c.base64 === undefined) continue;
      const blob = await request<{ sha: string }>(`${base}/git/blobs`, "POST", { content: c.base64, encoding: "base64" });
      blobs.set(c.path, blob.sha);
    }
    for (let attempt = 1; ; attempt++) {
      const head = await readHead();
      if (head !== snapshot.head) {
        const files = await readTree(head);
        if (changes.some((c) => files[c.path] !== snapshot.files[c.path]))
          throw new AdminError("Someone else changed this while you were editing. Copy anything you need, then reload to get their version.", 409);
      }
      const tree = await request<{ sha: string }>(`${base}/git/trees`, "POST", {
        base_tree: head,
        tree: changes.map((c) => {
          const item = { path: c.path, mode: "100644", type: "blob" };
          if (c.remove) return { ...item, sha: null };
          return c.base64 === undefined ? { ...item, content: c.text } : { ...item, sha: blobs.get(c.path) };
        }),
      });
      const created = await request<{ sha: string }>(`${base}/git/commits`, "POST", { message, tree: tree.sha, parents: [head] });
      try {
        await request(`${base}/git/refs/heads/${branch}`, "PATCH", { sha: created.sha, force: false });
      } catch (error) {
        // Another save landed in between, so check again against the new version.
        if (error instanceof AdminError && error.status === 422 && attempt < 3) continue;
        throw error;
      }
      return read(snapshot);
    }
  }

  /** A temporary address for a picture that is not on the live site yet. */
  async function pictureUrl(sha: string, path: string) {
    const { content } = await request<{ content: string }>(`${base}/git/blobs/${sha}`);
    const type = { png: "image/png", svg: "image/svg+xml", webp: "image/webp", gif: "image/gif", avif: "image/avif" }[
      path.split(".").pop()!.toLowerCase()
    ];
    return `data:${type ?? "image/jpeg"};base64,${content.replace(/\s/g, "")}`;
  }

  return { read, commit, pictureUrl };
}
export type Client = ReturnType<typeof createClient>;

import { createHash } from "node:crypto";
import settings from "../../admin/settings.json" with { type: "json" };

const REMEMBER = 5 * 60_000;
const allowed = new Map<string, number>();

/**
 * Orders are only for people who can change the shop's repository, which is
 * what signing in to /admin proves. GitHub checks the key on each new sign-in;
 * a good one is remembered for five minutes, and only as a fingerprint.
 * Returns null when allowed, otherwise the reply to send.
 */
export async function refuseUnlessOwner(request: Request): Promise<Response | null> {
  const token = /^Bearer (\S{10,300})$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) return Response.json({ message: "Sign in to see orders." }, { status: 401 });
  const print = createHash("sha256").update(token).digest("hex");
  if ((allowed.get(print) ?? 0) > Date.now()) return null;
  allowed.delete(print);

  let response: Response;
  try {
    response = await fetch(`https://api.github.com/repos/${settings.owner}/${settings.repo}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "shop-admin" },
      cache: "no-store",
    });
  } catch {
    return Response.json({ message: "GitHub could not be reached to check your sign-in. Try again." }, { status: 503 });
  }
  if (response.status === 401)
    return Response.json({ message: "The shop’s GitHub key has expired or was deleted." }, { status: 401 });
  const repo = response.ok ? ((await response.json()) as { permissions?: { push?: boolean } }) : null;
  if (repo?.permissions?.push !== true)
    return Response.json({ message: "This sign-in is not allowed to see orders." }, { status: 403 });
  allowed.set(print, Date.now() + REMEMBER);
  return null;
}

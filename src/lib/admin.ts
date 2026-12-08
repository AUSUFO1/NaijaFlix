import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Admin is internal (ADR 0012). Cloudflare Access sits in front of /admin and only lets the owner's
// email in. Every admin page AND every admin action also checks Access's signed token here, so a
// request that skips Access (or calls an action from another path) is refused.
// Local `next dev` is allowed without Access.

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

export async function adminEmail(): Promise<string | null> {
  if (process.env.NODE_ENV === "development") return "local-dev";
  const token = (await headers()).get("cf-access-jwt-assertion");
  const { env } = await getCloudflareContext({ async: true });
  const team = (env as unknown as Record<string, string | undefined>).ACCESS_TEAM_DOMAIN;
  const aud = (env as unknown as Record<string, string | undefined>).ACCESS_AUD;
  if (!token || !team || !aud) return null;
  try {
    jwks ??= createRemoteJWKSet(new URL(`${team}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, jwks, { issuer: team, audience: aud });
    return typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

// Use at the top of every admin page and action. Unknown visitors just see "not found".
export async function requireAdmin() {
  const email = await adminEmail();
  if (!email) notFound();
  return email;
}

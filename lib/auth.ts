import { cookies } from "next/headers";
import { signatureMatches, signPayload, tokensMatch } from "@/lib/secrets";

const COOKIE = "morel_admin";
const TWELVE_HOURS = 12 * 60 * 60 * 1000;

export function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "demo-atelier-morel-session";
}

/** Demo password when nothing is configured. Disabled on Vercel production. */
export function expectedAdminPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (process.env.VERCEL_ENV === "production") return null;
  return "morel-demo";
}

export function createSessionToken(now = Date.now()): string {
  const payload = `v1.${now + TWELVE_HOURS}`;
  return `${payload}.${signPayload(payload, sessionSecret())}`;
}

export function sessionTokenValid(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const [version, expires, signature] = token.split(".");
  if (version !== "v1" || !expires || !signature) return false;
  const payload = `${version}.${expires}`;
  if (!signatureMatches(payload, signature, sessionSecret())) return false;
  const expiry = Number(expires);
  return Number.isFinite(expiry) && expiry > now;
}

export function passwordMatches(input: string): boolean {
  const expected = expectedAdminPassword();
  if (!expected) return false;
  return tokensMatch(input, expected);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return sessionTokenValid(jar.get(COOKIE)?.value);
}

export async function writeSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1",
    path: "/",
    maxAge: TWELVE_HOURS / 1000,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { io } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { execute, queryOne } from "@/server/db";
import { verifyPassword } from "./password";

export const SESSION_COOKIE = "hr_session";
const SESSION_HOURS = 8;

export type Admin = { id: number; username: string };

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/* ---------- login throttling (in-memory, per client + username) ---------- */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const globalForAuth = globalThis as unknown as {
  __hrLoginAttempts?: Map<string, { count: number; resetAt: number }>;
};
const attempts = (globalForAuth.__hrLoginAttempts ??= new Map());

async function clientKey(username: string) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local";
  return `${ip}|${username.toLowerCase()}`;
}

export type LoginResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "locked" | "not_configured" };

export async function login(
  username: string,
  password: string,
): Promise<LoginResult> {
  const key = await clientKey(username);
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    return { ok: false, reason: "locked" };
  }

  const anyAdmin = queryOne<{ n: number }>("SELECT COUNT(*) AS n FROM admins");
  if (!anyAdmin?.n) return { ok: false, reason: "not_configured" };

  const admin = queryOne<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM admins WHERE username = ?",
    username,
  );

  if (!admin || !verifyPassword(password, admin.password_hash)) {
    const fresh = !entry || entry.resetAt <= now;
    attempts.set(key, {
      count: fresh ? 1 : entry.count + 1,
      resetAt: fresh ? now + WINDOW_MS : entry.resetAt,
    });
    return { ok: false, reason: "invalid" };
  }

  attempts.delete(key);

  const token = randomBytes(32).toString("base64url");
  const expires = new Date(now + SESSION_HOURS * 60 * 60 * 1000);
  execute("DELETE FROM sessions WHERE expires_at <= ?", new Date(now).toISOString());
  execute(
    "INSERT INTO sessions (token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    hashToken(token),
    admin.id,
    expires.toISOString(),
    new Date(now).toISOString(),
  );

  const proto = (await headers()).get("x-forwarded-proto");
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    path: "/",
    expires,
  });
  return { ok: true };
}

export async function logout() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    execute("DELETE FROM sessions WHERE token_hash = ?", hashToken(token));
  }
  store.delete(SESSION_COOKIE);
}

/** Reads the session cookie and returns the signed-in admin, if any. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // Never validate a session (or render what follows) during a prerender.
  await io();
  const admin = queryOne<Admin>(
    `SELECT a.id, a.username
       FROM sessions s JOIN admins a ON a.id = s.admin_id
      WHERE s.token_hash = ? AND s.expires_at > ?`,
    hashToken(token),
    new Date().toISOString(),
  );
  return admin ?? null;
});

/** Use at the top of every admin page, action and route handler. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

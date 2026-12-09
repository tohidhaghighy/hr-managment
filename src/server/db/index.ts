import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { hashPassword, verifyPassword } from "@/features/auth/password";
import { SCHEMA } from "./schema";
import { seedSampleData } from "./seed";

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

/**
 * The admin account is defined by ADMIN_USERNAME / ADMIN_PASSWORD in the
 * environment. Only a salted scrypt hash is stored; changing the env value
 * and restarting rotates the password.
 */
function syncAdminFromEnv(db: DatabaseSync) {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return;

  const existing = db
    .prepare("SELECT id, password_hash FROM admins WHERE username = ?")
    .get(username) as { id: number; password_hash: string } | undefined;

  if (!existing) {
    db.prepare(
      "INSERT INTO admins (username, password_hash, created_at) VALUES (?, ?, ?)",
    ).run(username, hashPassword(password), new Date().toISOString());
  } else if (!verifyPassword(password, existing.password_hash)) {
    db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
      hashPassword(password),
      existing.id,
    );
    db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(existing.id);
  }
}

function open() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "hr.db"));
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  syncAdminFromEnv(db);

  const seeded = db.prepare("SELECT 1 FROM meta WHERE key = 'seeded'").get();
  if (!seeded) {
    db.exec("BEGIN");
    try {
      seedSampleData(db);
      db.prepare("INSERT INTO meta (key, value) VALUES ('seeded', ?)").run(
        new Date().toISOString(),
      );
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  return db;
}

const globalForDb = globalThis as unknown as { __hrDb?: DatabaseSync };

export function getDb() {
  globalForDb.__hrDb ??= open();
  return globalForDb.__hrDb;
}

type Params = SQLInputValue[];

/** node:sqlite returns null-prototype rows; copy them into plain objects. */
export function queryAll<T>(sql: string, ...params: Params) {
  return getDb()
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row })) as T[];
}

export function queryOne<T>(sql: string, ...params: Params) {
  const row = getDb()
    .prepare(sql)
    .get(...params);
  return row ? ({ ...row } as T) : undefined;
}

export function execute(sql: string, ...params: Params) {
  const result = getDb()
    .prepare(sql)
    .run(...params);
  return {
    changes: Number(result.changes),
    lastInsertRowid: Number(result.lastInsertRowid),
  };
}

/** Escapes a user search term for use in `LIKE ? ESCAPE '\\'`. */
export const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

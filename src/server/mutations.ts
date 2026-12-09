import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/utils";
import { UPLOAD_DIR, queryOne } from "@/server/db";

/** Helpers shared by the features' Server Actions. */

export function uniqueSlug(table: "jobs" | "categories", base: string, fallback: string) {
  const root = slugify(base) || fallback;
  let slug = root;
  for (let i = 2; queryOne(`SELECT 1 FROM ${table} WHERE slug = ?`, slug); i++) {
    slug = `${root}-${i}`;
  }
  return slug;
}

export async function removeResumes(files: string[]) {
  await Promise.all(
    files.map((file) =>
      fs.rm(path.join(UPLOAD_DIR, path.basename(file)), { force: true }),
    ),
  );
}

export function refreshAll() {
  revalidatePath("/", "layout");
}

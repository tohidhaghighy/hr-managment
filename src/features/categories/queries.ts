import "server-only";
import { queryAll } from "@/server/db";
import type { Category, CategoryWithCounts } from "./types";

/** Categories that currently have at least one open job. */
export function listOpenCategories(nowIso: string) {
  return queryAll<Category & { open_count: number }>(
    `SELECT c.*, COUNT(j.id) AS open_count
       FROM categories c
       JOIN jobs j ON j.category_id = c.id
                  AND j.status = 'published' AND j.expires_at > ?
      GROUP BY c.id ORDER BY c.name`,
    nowIso,
  );
}

export function listCategories() {
  return queryAll<Category>("SELECT * FROM categories ORDER BY name");
}

export function listCategoriesWithCounts(nowIso: string) {
  return queryAll<CategoryWithCounts>(
    `SELECT c.*,
            COUNT(j.id) AS job_count,
            COALESCE(SUM(j.status = 'published' AND j.expires_at > ?), 0) AS open_count
       FROM categories c LEFT JOIN jobs j ON j.category_id = c.id
      GROUP BY c.id ORDER BY c.name`,
    nowIso,
  );
}

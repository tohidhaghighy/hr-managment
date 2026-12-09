import "server-only";
import { queryOne } from "@/server/db";

export function getDashboardStats(nowIso: string, soonIso: string, weekAgoIso: string) {
  return queryOne<{
    open_jobs: number;
    draft_jobs: number;
    expiring_soon: number;
    total_applications: number;
    new_applications: number;
    week_applications: number;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM jobs WHERE status = 'published' AND expires_at > ?) AS open_jobs,
       (SELECT COUNT(*) FROM jobs WHERE status = 'draft') AS draft_jobs,
       (SELECT COUNT(*) FROM jobs WHERE status = 'published' AND expires_at > ? AND expires_at <= ?) AS expiring_soon,
       (SELECT COUNT(*) FROM applications) AS total_applications,
       (SELECT COUNT(*) FROM applications WHERE status = 'new') AS new_applications,
       (SELECT COUNT(*) FROM applications WHERE created_at >= ?) AS week_applications`,
    nowIso,
    nowIso,
    soonIso,
    weekAgoIso,
  )!;
}

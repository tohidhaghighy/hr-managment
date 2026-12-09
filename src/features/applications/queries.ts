import "server-only";
import { likePattern, queryAll, queryOne } from "@/server/db";
import type { Application } from "./types";

const APPLICATION_SELECT = `
  SELECT a.*, j.title AS job_title, j.slug AS job_slug
    FROM applications a JOIN jobs j ON j.id = a.job_id
`;

export function listApplications(filters: {
  q?: string;
  status?: string;
  jobId?: number;
  limit?: number;
}) {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (filters.q) {
    where.push(
      "(a.full_name LIKE ? ESCAPE '\\' OR a.email LIKE ? ESCAPE '\\' OR a.phone LIKE ? ESCAPE '\\')",
    );
    const p = likePattern(filters.q);
    params.push(p, p, p);
  }
  if (filters.status) {
    where.push("a.status = ?");
    params.push(filters.status);
  }
  if (filters.jobId) {
    where.push("a.job_id = ?");
    params.push(filters.jobId);
  }

  return queryAll<Application>(
    `${APPLICATION_SELECT}
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY a.created_at DESC
      ${filters.limit ? `LIMIT ${Math.trunc(filters.limit)}` : ""}`,
    ...params,
  );
}

export function getApplication(id: number) {
  return queryOne<Application>(`${APPLICATION_SELECT} WHERE a.id = ?`, id);
}

export function countApplicationsByStatus(jobId?: number) {
  const rows = queryAll<{ status: string; n: number }>(
    `SELECT status, COUNT(*) AS n FROM applications
      ${jobId ? "WHERE job_id = ?" : ""} GROUP BY status`,
    ...(jobId ? [jobId] : []),
  );
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Record<
    string,
    number
  >;
}

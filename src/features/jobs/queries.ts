import "server-only";
import { likePattern, queryAll, queryOne } from "@/server/db";
import type { Job, JobFilters, JobWithCount } from "./types";

const JOB_SELECT = `
  SELECT j.*, c.name AS category_name, c.slug AS category_slug
    FROM jobs j LEFT JOIN categories c ON c.id = j.category_id
`;

/** Published and not yet expired. */
export function listOpenJobs(filters: JobFilters, nowIso: string) {
  const where = ["j.status = 'published'", "j.expires_at > ?"];
  const params: (string | number)[] = [nowIso];

  if (filters.q) {
    where.push(
      "(j.title LIKE ? ESCAPE '\\' OR j.summary LIKE ? ESCAPE '\\' OR j.location LIKE ? ESCAPE '\\')",
    );
    const p = likePattern(filters.q);
    params.push(p, p, p);
  }
  if (filters.category) {
    where.push("c.slug = ?");
    params.push(filters.category);
  }
  if (filters.type) {
    where.push("j.employment_type = ?");
    params.push(filters.type);
  }
  if (filters.mode) {
    where.push("j.work_mode = ?");
    params.push(filters.mode);
  }
  if (filters.level) {
    where.push("j.experience_level = ?");
    params.push(filters.level);
  }

  return queryAll<Job>(
    `${JOB_SELECT} WHERE ${where.join(" AND ")} ORDER BY j.created_at DESC`,
    ...params,
  );
}

export function getJobBySlug(slug: string) {
  return queryOne<Job>(`${JOB_SELECT} WHERE j.slug = ?`, slug);
}

export function getPublicStats(nowIso: string) {
  return queryOne<{ jobs: number; teams: number; locations: number }>(
    `SELECT COUNT(*) AS jobs,
            COUNT(DISTINCT category_id) AS teams,
            COUNT(DISTINCT NULLIF(location, '')) AS locations
       FROM jobs WHERE status = 'published' AND expires_at > ?`,
    nowIso,
  )!;
}

export function listJobsAdmin(
  filters: { q?: string; status?: string; category?: number },
  nowIso: string,
) {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (filters.q) {
    where.push("j.title LIKE ? ESCAPE '\\'");
    params.push(likePattern(filters.q));
  }
  if (filters.category) {
    where.push("j.category_id = ?");
    params.push(filters.category);
  }
  switch (filters.status) {
    case "open":
      where.push("j.status = 'published' AND j.expires_at > ?");
      params.push(nowIso);
      break;
    case "expired":
      where.push("j.status = 'published' AND j.expires_at <= ?");
      params.push(nowIso);
      break;
    case "draft":
    case "closed":
      where.push("j.status = ?");
      params.push(filters.status);
      break;
  }

  return queryAll<JobWithCount>(
    `SELECT j.*, c.name AS category_name, c.slug AS category_slug,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS application_count,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'new') AS new_count
       FROM jobs j LEFT JOIN categories c ON c.id = j.category_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY j.created_at DESC`,
    ...params,
  );
}

export function getJobById(id: number) {
  return queryOne<Job>(`${JOB_SELECT} WHERE j.id = ?`, id);
}

export function listJobOptions() {
  return queryAll<{ id: number; title: string }>(
    "SELECT id, title FROM jobs ORDER BY title",
  );
}

export function listExpiringJobs(nowIso: string, limit = 5) {
  return queryAll<JobWithCount>(
    `SELECT j.*, c.name AS category_name, c.slug AS category_slug,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS application_count,
            0 AS new_count
       FROM jobs j LEFT JOIN categories c ON c.id = j.category_id
      WHERE j.status = 'published' AND j.expires_at > ?
      ORDER BY j.expires_at ASC LIMIT ?`,
    nowIso,
    limit,
  );
}

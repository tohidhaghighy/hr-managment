import type { MetadataRoute } from "next";
import { SITE_URL, absoluteUrl } from "@/config/site";
import { listOpenJobs } from "@/features/jobs/queries";
import { jobPath } from "@/features/jobs/structured-data";
import { requestTime } from "@/lib/request-time";

/** Generated per request, so new and expired positions show up immediately. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = await requestTime();
  const jobs = listOpenJobs({}, new Date(now).toISOString());
  const latest = jobs.reduce(
    (max, job) => (job.updated_at > max ? job.updated_at : max),
    "",
  );

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: latest || new Date(now),
      changeFrequency: "daily",
      priority: 1,
    },
    ...jobs.map((job) => ({
      url: absoluteUrl(jobPath(job)),
      lastModified: job.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

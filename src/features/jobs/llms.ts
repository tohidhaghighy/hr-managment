import "server-only";
import { SITE, SITE_URL, absoluteUrl } from "@/config/site";
import { plainText } from "@/lib/rich-text";
import { requestTime } from "@/lib/request-time";
import { formatDate, isKeyOf } from "@/lib/utils";
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, WORK_MODES } from "./constants";
import { formatSalary } from "./format";
import { listOpenJobs } from "./queries";
import { jobPath } from "./structured-data";
import type { Job } from "./types";

const label = <T extends Record<string, string>>(table: T, key: string) =>
  isKeyOf(table, key) ? table[key] : key;

function facts(job: Job) {
  return [
    job.category_name && `دسته‌بندی: ${job.category_name}`,
    job.location && `محل کار: ${job.location}`,
    `نوع همکاری: ${label(EMPLOYMENT_TYPES, job.employment_type)}`,
    `شیوه کار: ${label(WORK_MODES, job.work_mode)}`,
    `سطح تجربه: ${label(EXPERIENCE_LEVELS, job.experience_level)}`,
    formatSalary(job) && `حقوق: ${formatSalary(job)}`,
    `مهلت ارسال درخواست: ${formatDate(job.expires_at)}`,
  ].filter(Boolean) as string[];
}

/**
 * Markdown overview of the site for language models (https://llmstxt.org).
 * `full` also includes every position's complete text.
 */
export async function buildLlmsText({ full }: { full: boolean }) {
  const now = await requestTime();
  const jobs = listOpenJobs({}, new Date(now).toISOString());

  const lines = [
    `# ${SITE.name} — ${SITE.tagline}`,
    "",
    `> ${SITE.description}`,
    "",
    `این سایت فهرست موقعیت‌های شغلی فعال ${SITE.name} است. هر موقعیت صفحه‌ای با شرح کامل، شرایط احراز، مزایا و فرم ارسال درخواست (همراه با بارگذاری رزومه) دارد. برای ارسال درخواست نیازی به ثبت‌نام نیست.`,
    "",
    `## موقعیت‌های شغلی فعال (${jobs.length})`,
    "",
  ];

  if (jobs.length === 0) lines.push("در حال حاضر موقعیت شغلی فعالی وجود ندارد.", "");

  for (const job of jobs) {
    const url = absoluteUrl(jobPath(job));
    if (!full) {
      lines.push(
        `- [${job.title}](${url}): ${[job.summary, ...facts(job)].filter(Boolean).join(" · ")}`,
      );
      continue;
    }
    lines.push(`### ${job.title}`, "", `نشانی: ${url}`, "", ...facts(job).map((f) => `- ${f}`), "");
    for (const [heading, body] of [
      ["درباره این موقعیت", job.description],
      ["شرح وظایف", job.responsibilities],
      ["شرایط احراز", job.requirements],
      ["مزایا و تسهیلات", job.benefits],
    ]) {
      const text = plainText(body);
      if (text) lines.push(`#### ${heading}`, "", text, "");
    }
  }

  lines.push(
    "",
    "## پیوندها",
    "",
    `- [فهرست موقعیت‌های شغلی](${SITE_URL}/)`,
    `- [نقشه سایت](${SITE_URL}/sitemap.xml)`,
    full
      ? `- [نسخه خلاصه](${SITE_URL}/llms.txt)`
      : `- [متن کامل همه موقعیت‌ها](${SITE_URL}/llms-full.txt)`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

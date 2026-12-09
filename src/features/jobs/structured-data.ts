import "server-only";
import { SITE, SITE_URL, absoluteUrl } from "@/config/site";
import { sanitizeRich } from "@/lib/rich-text";
import type { Job } from "./types";

/** Google's JobPosting vocabulary for our employment types. */
const EMPLOYMENT_TYPE: Record<string, string> = {
  full_time: "FULL_TIME",
  part_time: "PART_TIME",
  contract: "CONTRACTOR",
  internship: "INTERN",
  temporary: "TEMPORARY",
};

const SALARY_UNIT: Record<string, string> = {
  month: "MONTH",
  year: "YEAR",
  hour: "HOUR",
};

export const jobPath = (job: Pick<Job, "slug">) => `/jobs/${job.slug}`;

export function isJobOpen(job: Pick<Job, "status" | "expires_at">, now: number) {
  return job.status === "published" && new Date(job.expires_at).getTime() > now;
}

/**
 * schema.org JobPosting, as required for Google for Jobs.
 * Only emit this for positions that are still open.
 */
export function jobPostingJsonLd(job: Job) {
  const section = (heading: string, body: string) => {
    const html = sanitizeRich(body);
    return html ? `<h3>${heading}</h3>${html}` : "";
  };
  const description =
    sanitizeRich(job.description) +
    section("شرح وظایف", job.responsibilities) +
    section("شرایط احراز", job.requirements) +
    section("مزایا و تسهیلات", job.benefits);

  const remote = job.work_mode === "remote";

  // schema.org needs an ISO 4217 code; toman is not one (1 toman = 10 rials).
  const toman = job.salary_currency === "IRT";
  const amount = (value: number | null) =>
    value === null ? undefined : toman ? value * 10 : value;
  const hasSalary = job.salary_min !== null || job.salary_max !== null;

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "@id": `${absoluteUrl(jobPath(job))}#job`,
    url: absoluteUrl(jobPath(job)),
    title: job.title,
    description,
    inLanguage: SITE.language,
    identifier: {
      "@type": "PropertyValue",
      name: SITE.name,
      value: String(job.id),
    },
    datePosted: job.created_at,
    validThrough: job.expires_at,
    employmentType: EMPLOYMENT_TYPE[job.employment_type] ?? "OTHER",
    totalJobOpenings: job.openings,
    directApply: true,
    ...(job.category_name ? { occupationalCategory: job.category_name } : {}),
    hiringOrganization: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE.name,
      sameAs: SITE_URL,
      logo: absoluteUrl("/icon.svg"),
    },
    ...(remote
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: SITE.country },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.location || undefined,
              addressCountry: SITE.country,
            },
          },
        }),
    ...(hasSalary
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: toman ? "IRR" : job.salary_currency,
            value: {
              "@type": "QuantitativeValue",
              minValue: amount(job.salary_min),
              maxValue: amount(job.salary_max),
              unitText: SALARY_UNIT[job.salary_period] ?? "MONTH",
            },
          },
        }
      : {}),
  };
}

/** schema.org ItemList of the open positions shown on the listing page. */
export function jobListJsonLd(jobs: Job[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE.tagline} ${SITE.name}`,
    numberOfItems: jobs.length,
    itemListElement: jobs.map((job, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: job.title,
      url: absoluteUrl(jobPath(job)),
    })),
  };
}

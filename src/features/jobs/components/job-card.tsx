import Link from "next/link";
import {
  ArrowUpLeft,
  Banknote,
  Briefcase,
  Clock,
  Laptop,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui";
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  WORK_MODES,
} from "@/features/jobs/constants";
import { isKeyOf, cn, daysUntil, deadlineLabel, timeAgo } from "@/lib/utils";
import type { Job } from "@/features/jobs/types";
import { formatSalary } from "@/features/jobs/format";

export function jobLabels(job: Job) {
  return {
    type: isKeyOf(EMPLOYMENT_TYPES, job.employment_type)
      ? EMPLOYMENT_TYPES[job.employment_type]
      : job.employment_type,
    mode: isKeyOf(WORK_MODES, job.work_mode)
      ? WORK_MODES[job.work_mode]
      : job.work_mode,
    level: isKeyOf(EXPERIENCE_LEVELS, job.experience_level)
      ? EXPERIENCE_LEVELS[job.experience_level]
      : job.experience_level,
    salary: formatSalary(job),
  };
}

export function JobCard({ job, now }: { job: Job; now: number }) {
  const { type, mode, level, salary } = jobLabels(job);
  const daysLeft = daysUntil(job.expires_at, now);
  const isNew = now - new Date(job.created_at).getTime() < 4 * 86400000;

  return (
    <article className="h-full">
      <Link
        href={`/jobs/${job.slug}`}
        className="group card block h-full p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {job.category_name && (
                <Badge tone="brand">{job.category_name}</Badge>
              )}
              <Badge>{level}</Badge>
              {isNew && <Badge tone="blue">جدید</Badge>}
            </div>
            <h3 className="mt-3 text-lg font-bold text-zinc-900 transition group-hover:text-brand-700">
              {job.title}
            </h3>
            {job.summary && (
              <p className="mt-1.5 line-clamp-2 text-sm leading-7 text-zinc-500">
                {job.summary}
              </p>
            )}
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-zinc-200 text-zinc-400 transition group-hover:border-orange-600 group-hover:bg-orange-600 group-hover:text-white">
            <ArrowUpLeft className="size-4.5" />
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-600">
          {job.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-zinc-400" />
              {job.location}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="size-4 text-zinc-400" />
            {type}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Laptop className="size-4 text-zinc-400" />
            {mode}
          </span>
          {salary && (
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="size-4 text-zinc-400" />
              {salary}
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500">
          <span>
            انتشار:{" "}
            <time dateTime={job.created_at}>
              {timeAgo(job.created_at, now)}
            </time>
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-medium",
              daysLeft <= 7 ? "text-amber-600" : "text-zinc-500",
            )}
          >
            <Clock className="size-3.5" />
            {deadlineLabel(job.expires_at, now)}
          </span>
        </div>
      </Link>
    </article>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteJobAction, setJobStatusAction } from "@/features/jobs/actions";
import {
  Notice,
  PageHeader,
  TableSkeleton,
  Tabs,
  first,
} from "@/components/admin/page-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { EmptyState } from "@/components/ui";
import { JobStatusBadge } from "@/features/jobs/components/job-status-badge";
import { requireAdmin } from "@/features/auth/session";
import { EMPLOYMENT_TYPES } from "@/features/jobs/constants";
import { isKeyOf, cn, daysUntil, fa, formatDate } from "@/lib/utils";
import { listJobsAdmin } from "@/features/jobs/queries";
import { requestTime } from "@/lib/request-time";

export const metadata: Metadata = { title: "موقعیت‌های شغلی" };

type Props = PageProps<"/admin/jobs">;

const TABS = [
  ["", "همه"],
  ["open", "فعال"],
  ["draft", "پیش‌نویس"],
  ["expired", "منقضی‌شده"],
  ["closed", "بسته‌شده"],
] as const;

export default function JobsPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader
        title="موقعیت‌های شغلی"
        description="آگهی بسازید، زمان انقضا تعیین کنید و انتشار را مدیریت کنید."
        actions={
          <Link href="/admin/jobs/new" className="btn btn-brand">
            <Plus className="size-4" />
            موقعیت شغلی جدید
          </Link>
        }
      />
      <Suspense fallback={<TableSkeleton />}>
        <JobsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function JobsTable({ searchParams }: { searchParams: Props["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = first(sp.status);
  const now = await requestTime();
  const nowIso = new Date(now).toISOString();

  const all = listJobsAdmin({}, nowIso);
  const jobs = status ? listJobsAdmin({ status }, nowIso) : all;

  const isExpired = (j: { expires_at: string }) => j.expires_at <= nowIso;
  const counts: Record<string, number> = {
    "": all.length,
    open: all.filter((j) => j.status === "published" && !isExpired(j)).length,
    draft: all.filter((j) => j.status === "draft").length,
    expired: all.filter((j) => j.status === "published" && isExpired(j)).length,
    closed: all.filter((j) => j.status === "closed").length,
  };

  return (
    <div className="space-y-5">
      <Notice code={first(sp.notice)} />

      <Tabs
        items={TABS.map(([value, label]) => ({
          href: value ? `/admin/jobs?status=${value}` : "/admin/jobs",
          label,
          count: counts[value],
          active: status === value,
        }))}
      />

      {jobs.length === 0 ? (
        <EmptyState
          icon={<BriefcaseBusiness className="size-5" />}
          title={status ? "موردی در این بخش وجود ندارد" : "هنوز موقعیت شغلی‌ای ثبت نشده"}
          action={
            <Link href="/admin/jobs/new" className="btn btn-brand">
              <Plus className="size-4" />
              ایجاد موقعیت شغلی
            </Link>
          }
        >
          برای دریافت درخواست همکاری، اولین موقعیت شغلی خود را منتشر کنید.
        </EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[780px] text-start text-sm">
            <thead className="border-b border-zinc-100 text-xs text-zinc-500">
              <tr>
                <th className="px-5 py-3 text-start font-medium">عنوان</th>
                <th className="px-4 py-3 text-start font-medium">وضعیت</th>
                <th className="px-4 py-3 text-start font-medium">درخواست‌ها</th>
                <th className="px-4 py-3 text-start font-medium">انقضا</th>
                <th className="px-5 py-3 text-end font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {jobs.map((job) => {
                const expired = isExpired(job);
                const days = daysUntil(job.expires_at, now);
                return (
                  <tr key={job.id} className="align-middle hover:bg-zinc-50/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/jobs/${job.id}/edit`}
                        className="font-semibold text-zinc-900 hover:text-brand-700"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-1 text-xs text-zinc-500">
                        {[
                          job.category_name ?? "بدون دسته‌بندی",
                          job.location,
                          isKeyOf(EMPLOYMENT_TYPES, job.employment_type)
                            ? EMPLOYMENT_TYPES[job.employment_type]
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <JobStatusBadge status={job.status} expired={expired} />
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/applications?job=${job.id}`}
                        className="inline-flex items-center gap-2 font-semibold text-zinc-900 tabular-nums hover:text-brand-700"
                      >
                        {fa(job.application_count)}
                        {job.new_count > 0 && (
                          <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700">
                            {fa(job.new_count)} جدید
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-zinc-900">{formatDate(job.expires_at)}</span>
                      <p
                        className={cn(
                          "mt-0.5 text-xs",
                          expired
                            ? "text-red-600"
                            : days <= 7
                              ? "text-amber-600"
                              : "text-zinc-500",
                        )}
                      >
                        {expired
                          ? "منقضی شده"
                          : days === 0
                            ? "کمتر از یک روز مانده"
                            : `${fa(days)} روز مانده`}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <form action={setJobStatusAction}>
                          <input type="hidden" name="id" value={job.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={job.status === "published" ? "closed" : "published"}
                          />
                          <SubmitButton className="btn btn-sm btn-outline">
                            {job.status === "published" ? "بستن" : "انتشار"}
                          </SubmitButton>
                        </form>
                        {job.status !== "draft" && (
                          <Link
                            href={`/jobs/${job.slug}`}
                            target="_blank"
                            title="مشاهده در سایت"
                            className="btn btn-sm btn-ghost px-2"
                          >
                            <ExternalLink className="size-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/jobs/${job.id}/edit`}
                          title="ویرایش"
                          className="btn btn-sm btn-ghost px-2"
                        >
                          <Pencil className="size-4" />
                        </Link>
                        <form action={deleteJobAction}>
                          <input type="hidden" name="id" value={job.id} />
                          <SubmitButton
                            title="حذف"
                            className="btn btn-sm btn-ghost px-2 hover:bg-red-50 hover:text-red-600"
                            confirm={`«${job.title}» حذف شود؟ ${fa(job.application_count)} درخواست و رزومه مربوط به آن برای همیشه پاک می‌شود.`}
                          >
                            <Trash2 className="size-4" />
                          </SubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Download, Inbox, Search, Star } from "lucide-react";
import {
  Notice,
  PageHeader,
  TableSkeleton,
  Tabs,
  first,
} from "@/components/admin/page-parts";
import {
  ApplicationStatusBadge,
} from "@/features/applications/components/application-status-badge";
import { EmptyState } from "@/components/ui";
import { requireAdmin } from "@/features/auth/session";
import { APPLICATION_STATUSES } from "@/features/applications/constants";
import { isKeyOf, fa, formatDate, initials, timeAgo } from "@/lib/utils";
import {
  countApplicationsByStatus,
  listApplications,
} from "@/features/applications/queries";
import { listJobOptions } from "@/features/jobs/queries";
import { requestTime } from "@/lib/request-time";

export const metadata: Metadata = { title: "درخواست‌ها" };

type Props = PageProps<"/admin/applications">;

export default function ApplicationsPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader
        title="درخواست‌های همکاری"
        description="متقاضیان را بررسی کنید، رزومه‌ها را دریافت کنید و آن‌ها را در مراحل استخدام جابه‌جا کنید."
        actions={
          <a href="/api/applications/export" className="btn btn-outline">
            <Download className="size-4" />
            خروجی اکسل (CSV)
          </a>
        }
      />
      <Suspense fallback={<TableSkeleton rows={6} />}>
        <ApplicationsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ApplicationsTable({
  searchParams,
}: {
  searchParams: Props["searchParams"];
}) {
  await requireAdmin();
  const sp = await searchParams;
  const now = await requestTime();

  const statusParam = first(sp.status);
  const status = isKeyOf(APPLICATION_STATUSES, statusParam) ? statusParam : "";
  const q = first(sp.q).slice(0, 80);
  const jobParam = first(sp.job);
  const jobId = /^\d+$/.test(jobParam) ? Number(jobParam) : undefined;

  const jobs = listJobOptions();
  const applications = listApplications({ q, status, jobId });
  const counts = countApplicationsByStatus(jobId);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  const href = (nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (jobId) params.set("job", String(jobId));
    if (q) params.set("q", q);
    const query = params.toString();
    return query ? `/admin/applications?${query}` : "/admin/applications";
  };

  return (
    <div className="space-y-5">
      <Notice code={first(sp.notice)} />

      <Form
        action="/admin/applications"
        key={`${q}|${jobId ?? ""}|${status}`}
        className="card flex flex-wrap items-center gap-3 p-3"
      >
        {status && <input type="hidden" name="status" value={status} />}
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="جست‌وجوی نام، ایمیل یا شماره تماس"
            aria-label="جست‌وجوی درخواست‌ها"
            className="input ps-10"
          />
        </div>
        <select
          name="job"
          defaultValue={jobId ?? ""}
          aria-label="موقعیت شغلی"
          className="input w-full sm:w-64"
        >
          <option value="">همه موقعیت‌های شغلی</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-brand">
          اعمال فیلتر
        </button>
        {(q || jobId) && (
          <Link
            href={status ? `/admin/applications?status=${status}` : "/admin/applications"}
            className="btn btn-ghost"
          >
            پاک کردن
          </Link>
        )}
      </Form>

      <Tabs
        items={[
          { href: href(""), label: "همه", count: total, active: status === "" },
          ...Object.entries(APPLICATION_STATUSES).map(([value, label]) => ({
            href: href(value),
            label,
            count: counts[value] ?? 0,
            active: status === value,
          })),
        ]}
      />

      {applications.length === 0 ? (
        <EmptyState icon={<Inbox className="size-5" />} title="درخواستی پیدا نشد">
          {q || jobId || status
            ? "فیلترهای بالا را تغییر دهید."
            : "به‌محض ارسال درخواست از سوی متقاضیان، اینجا نمایش داده می‌شود."}
        </EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-zinc-100 text-xs text-zinc-500">
              <tr>
                <th className="px-5 py-3 text-start font-medium">متقاضی</th>
                <th className="px-4 py-3 text-start font-medium">موقعیت شغلی</th>
                <th className="px-4 py-3 text-start font-medium">تاریخ درخواست</th>
                <th className="px-4 py-3 text-start font-medium">امتیاز</th>
                <th className="px-5 py-3 text-start font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {applications.map((a) => (
                <tr key={a.id} className="relative hover:bg-zinc-50/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                        {initials(a.full_name)}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/applications/${a.id}`}
                          className="font-semibold text-zinc-900 after:absolute after:inset-0 hover:text-brand-700"
                        >
                          {a.full_name}
                        </Link>
                        <p dir="ltr" className="truncate text-end text-xs text-zinc-500">
                          {a.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-700">{a.job_title}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="text-zinc-900">{formatDate(a.created_at)}</span>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {timeAgo(a.created_at, now)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    {a.rating ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-900 tabular-nums">
                        <Star className="size-4 fill-amber-400 text-amber-400" />
                        {fa(a.rating)}
                      </span>
                    ) : (
                      <span className="text-zinc-300">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <ApplicationStatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

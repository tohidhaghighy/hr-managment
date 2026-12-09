import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarClock,
  Inbox,
  Plus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/admin/page-parts";
import {
  ApplicationStatusBadge,
} from "@/features/applications/components/application-status-badge";
import { EmptyState } from "@/components/ui";
import { requireAdmin } from "@/features/auth/session";
import { APPLICATION_STATUSES } from "@/features/applications/constants";
import {
  countApplicationsByStatus,
  listApplications,
} from "@/features/applications/queries";
import { getDashboardStats } from "@/features/dashboard/queries";
import { listExpiringJobs } from "@/features/jobs/queries";
import { requestTime } from "@/lib/request-time";
import { cn, daysUntil, fa, formatDate, initials, timeAgo } from "@/lib/utils";

const DAY = 86400000;

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="داشبورد"
        description="نمای کلی موقعیت‌های شغلی فعال و درخواست‌های رسیده"
        actions={
          <Link href="/admin/jobs/new" className="btn btn-brand">
            <Plus className="size-4" />
            موقعیت شغلی جدید
          </Link>
        }
      />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  await requireAdmin();
  const now = await requestTime();
  const nowIso = new Date(now).toISOString();

  const stats = getDashboardStats(
    nowIso,
    new Date(now + 7 * DAY).toISOString(),
    new Date(now - 7 * DAY).toISOString(),
  );
  const recent = listApplications({ limit: 6 });
  const byStatus = countApplicationsByStatus();
  const expiring = listExpiringJobs(nowIso, 5);
  const maxStatus = Math.max(1, ...Object.values(byStatus));

  const cards = [
    {
      label: "موقعیت‌های فعال",
      value: stats.open_jobs,
      sub: `${fa(stats.draft_jobs)} پیش‌نویس`,
      icon: BriefcaseBusiness,
      href: "/admin/jobs?status=open",
      tone: "bg-brand-100 text-brand-700",
    },
    {
      label: "کل درخواست‌ها",
      value: stats.total_applications,
      sub: `${fa(stats.week_applications)} درخواست در ۷ روز گذشته`,
      icon: Users,
      href: "/admin/applications",
      tone: "bg-sky-100 text-sky-700",
    },
    {
      label: "در انتظار بررسی",
      value: stats.new_applications,
      sub: "درخواست‌های جدید بررسی‌نشده",
      icon: Inbox,
      href: "/admin/applications?status=new",
      tone: "bg-violet-100 text-violet-700",
    },
    {
      label: "رو به پایان",
      value: stats.expiring_soon,
      sub: "کمتر از ۷ روز تا پایان مهلت",
      icon: CalendarClock,
      href: "/admin/jobs?status=open",
      tone: "bg-amber-100 text-amber-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, href, tone }) => (
          <Link
            key={label}
            href={href}
            className="card group p-5 transition hover:border-brand-300 hover:shadow-lift"
          >
            <div className="flex items-center justify-between">
              <span className={cn("grid size-10 place-items-center rounded-xl", tone)}>
                <Icon className="size-5" />
              </span>
              <ArrowLeft className="size-4 text-zinc-300 transition group-hover:-translate-x-0.5 group-hover:text-orange-500" />
            </div>
            <p className="mt-4 text-3xl font-extrabold text-zinc-900 tabular-nums">
              {fa(value)}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-700">{label}</p>
            <p className="mt-1 text-xs text-zinc-500">{sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <h2 className="font-bold text-zinc-900">آخرین درخواست‌ها</h2>
            <Link
              href="/admin/applications"
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              مشاهده همه
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={<Inbox className="size-5" />} title="هنوز درخواستی ثبت نشده">
                به‌محض ارسال درخواست از سوی متقاضیان، اینجا نمایش داده می‌شود.
              </EmptyState>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {recent.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/admin/applications/${a.id}`}
                    className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-zinc-50"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                      {initials(a.full_name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-zinc-900">
                        {a.full_name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-500">
                        {a.job_title} · {timeAgo(a.created_at, now)}
                      </span>
                    </span>
                    <ApplicationStatusBadge status={a.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-bold text-zinc-900">مراحل استخدام</h2>
            <ul className="mt-4 space-y-3">
              {Object.entries(APPLICATION_STATUSES).map(([status, label]) => {
                const count = byStatus[status] ?? 0;
                return (
                  <li key={status}>
                    <Link
                      href={`/admin/applications?status=${status}`}
                      className="group block"
                    >
                      <div className="flex justify-between text-sm">
                        <span className="text-zinc-600 group-hover:text-zinc-900">
                          {label}
                        </span>
                        <span className="font-semibold text-zinc-900 tabular-nums">
                          {fa(count)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className="h-full rounded-full bg-orange-500"
                          style={{ width: `${(count / maxStatus) * 100}%` }}
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="font-bold text-zinc-900">نزدیک‌ترین مهلت‌ها</h2>
            {expiring.length === 0 ? (
              <p className="mt-3 text-sm text-zinc-500">موقعیت شغلی فعالی وجود ندارد.</p>
            ) : (
              <ul className="mt-3 divide-y divide-zinc-100">
                {expiring.map((job) => {
                  const days = daysUntil(job.expires_at, now);
                  return (
                    <li key={job.id}>
                      <Link
                        href={`/admin/jobs/${job.id}/edit`}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-zinc-900 hover:text-brand-700">
                            {job.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-zinc-500">
                            {formatDate(job.expires_at)} · {fa(job.application_count)}{" "}
                            درخواست
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                            days <= 7
                              ? "bg-amber-100 text-amber-700"
                              : "bg-zinc-100 text-zinc-600",
                          )}
                        >
                          {days <= 0 ? "امروز" : `${fa(days)} روز`}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card p-5">
            <div className="skeleton size-10 rounded-xl" />
            <div className="skeleton mt-4 h-8 w-16" />
            <div className="skeleton mt-2 h-4 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="skeleton h-80 rounded-2xl" />
        <div className="skeleton h-80 rounded-2xl" />
      </div>
    </div>
  );
}

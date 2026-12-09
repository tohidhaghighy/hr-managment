import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowDown,
  FileText,
  HeartHandshake,
  MessagesSquare,
  PartyPopper,
  Rocket,
  SearchX,
  Sparkles,
  Sprout,
} from "lucide-react";
import { JobCard } from "@/features/jobs/components/job-card";
import { JobFilters } from "@/features/jobs/components/job-filters";
import { EmptyState } from "@/components/ui";
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  WORK_MODES,
} from "@/features/jobs/constants";
import { SITE } from "@/config/site";
import { isKeyOf, cn, fa } from "@/lib/utils";
import { getPublicStats, listOpenJobs } from "@/features/jobs/queries";
import { listOpenCategories } from "@/features/categories/queries";
import { requestTime } from "@/lib/request-time";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { jobListJsonLd } from "@/features/jobs/structured-data";
import { organizationJsonLd, webSiteJsonLd } from "@/lib/seo";

// Filtered views (?category=…) all point search engines at the one listing page.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

type SearchParams = PageProps<"/">["searchParams"];

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={webSiteJsonLd()} />

      <section className="hero-bg relative isolate overflow-hidden border-b border-zinc-200/70">
        <div className="hero-grid absolute inset-0 -z-10" />
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="animate-fade-up max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-orange-400 opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-orange-500" />
              </span>
              در حال استخدام هستیم
            </span>
            <h1 className="mt-6 text-4xl leading-[1.35] font-extrabold text-balance text-zinc-900 sm:text-6xl sm:leading-[1.3]">
              بهترین فصل{" "}
              <span className="bg-gradient-to-l from-orange-500 to-amber-500 bg-clip-text text-transparent">
                مسیر شغلی‌تان
              </span>{" "}
              را با ما بسازید
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-9 text-zinc-600">
              به تیمی بپیوندید که به مسئولیت‌پذیری، کیفیت کار و احترام اهمیت
              می‌دهد. موقعیت‌های شغلی فعال را ببینید و در چند دقیقه، بدون نیاز
              به ثبت‌نام، درخواست بدهید.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#positions" className="btn btn-lg btn-brand">
                مشاهده موقعیت‌های شغلی
                <ArrowDown className="size-4.5" />
              </a>
              <a href="#process" className="btn btn-lg btn-outline">
                فرایند استخدام
              </a>
            </div>
          </div>

          <Suspense fallback={<HeroStatsShell />}>
            <HeroStats />
          </Suspense>
        </div>
      </section>

      <section id="positions" className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="mb-8">
          <p className="text-sm font-bold text-brand-700">موقعیت‌های شغلی</p>
          <h2 className="mt-2 text-3xl font-extrabold text-zinc-900">
            نقش مناسب خودتان را پیدا کنید
          </h2>
        </div>
        <Suspense fallback={<PositionsSkeleton />}>
          <Positions searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="border-y border-zinc-200 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-16 sm:grid-cols-3 sm:py-20">
          {[
            {
              icon: Sprout,
              title: "فضای رشد",
              text: "بودجه سالانه آموزش، منتورینگ و مسیر شغلی روشن برای هر نقش.",
            },
            {
              icon: HeartHandshake,
              title: "اول، آدم‌ها",
              text: "ساعت کاری منعطف، بیمه تکمیلی خانواده و تیم‌هایی که هوای هم را دارند.",
            },
            {
              icon: Rocket,
              title: "مالکیت واقعی",
              text: "تیم‌های کوچک، بازخورد سریع و کاری که به دست مشتری واقعی می‌رسد.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-zinc-100 bg-zinc-50 p-6"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-brand-100 text-brand-700">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-5 text-base font-bold text-zinc-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="process" className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-brand-700">فرایند استخدام</p>
          <h2 className="mt-2 text-3xl font-extrabold text-zinc-900">
            ساده، شفاف و محترمانه
          </h2>
          <p className="mt-3 leading-8 text-zinc-600">
            به همه درخواست‌ها پاسخ می‌دهیم. بیشتر متقاضیان ظرف یک هفته از ما خبر
            می‌گیرند.
          </p>
        </div>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: FileText,
              title: "ارسال درخواست",
              text: "رزومه و اطلاعات خود را از طریق فرم صفحه هر موقعیت شغلی بفرستید.",
            },
            {
              icon: Sparkles,
              title: "بررسی",
              text: "تیم منابع انسانی و مدیر مربوط، تک‌تک درخواست‌ها را می‌خوانند.",
            },
            {
              icon: MessagesSquare,
              title: "مصاحبه",
              text: "با تیم آشنا می‌شوید، از تجربه‌هایتان می‌گویید و هر سؤالی دارید می‌پرسید.",
            },
            {
              icon: PartyPopper,
              title: "پیشنهاد همکاری",
              text: "پیشنهاد شفافی می‌دهیم و برای شروع روز اول کنارتان هستیم.",
            },
          ].map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="card relative p-6">
              <span className="absolute end-6 top-5 text-sm font-bold text-zinc-300">
                {fa(i + 1)}
              </span>
              <Icon className="size-6 text-orange-600" />
              <h3 className="mt-4 text-base font-bold text-zinc-900">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-7 text-zinc-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

/* ------------------------------- hero stats ------------------------------- */

function StatGrid({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-zinc-200 pt-8">
      {items.map(([label, value]) => (
        <div key={label}>
          <dd className="text-3xl font-extrabold text-zinc-900 tabular-nums">
            {value}
          </dd>
          <dt className="mt-1 text-sm text-zinc-500">{label}</dt>
        </div>
      ))}
    </dl>
  );
}

function HeroStatsShell() {
  return (
    <StatGrid
      items={[
        ["موقعیت شغلی فعال", "–"],
        ["تیم در حال جذب", "–"],
        ["شهر", "–"],
      ]}
    />
  );
}

async function HeroStats() {
  const stats = getPublicStats(new Date(await requestTime()).toISOString());
  return (
    <StatGrid
      items={[
        ["موقعیت شغلی فعال", fa(stats.jobs)],
        ["تیم در حال جذب", fa(stats.teams)],
        ["شهر", fa(stats.locations)],
      ]}
    />
  );
}

/* -------------------------------- positions ------------------------------- */

async function Positions({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const now = await requestTime();
  const nowIso = new Date(now).toISOString();

  const type = first(sp.type);
  const mode = first(sp.mode);
  const level = first(sp.level);
  const values = {
    q: first(sp.q).slice(0, 80),
    category: first(sp.category),
    type: isKeyOf(EMPLOYMENT_TYPES, type) ? type : "",
    mode: isKeyOf(WORK_MODES, mode) ? mode : "",
    level: isKeyOf(EXPERIENCE_LEVELS, level) ? level : "",
  };

  const categories = listOpenCategories(nowIso);
  if (!categories.some((c) => c.slug === values.category)) values.category = "";

  const jobs = listOpenJobs(values, nowIso);
  const filtered = Object.values(values).some(Boolean);
  const totalOpen = getPublicStats(nowIso).jobs;

  const chipHref = (slug: string) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...values, category: slug })) {
      if (value) params.set(key, value);
    }
    const query = params.toString();
    return query ? `/?${query}` : "/";
  };

  return (
    <div className="space-y-6">
      <JobFilters
        key={JSON.stringify(values)}
        categories={categories.map(({ slug, name }) => ({ slug, name }))}
        values={values}
      />

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {[
            { slug: "", name: "همه", open_count: totalOpen },
            ...categories,
          ].map((c) => {
            const active = values.category === c.slug;
            return (
              <Link
                key={c.slug || "all"}
                href={chipHref(c.slug)}
                scroll={false}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  active
                    ? "border-orange-600 bg-orange-600 text-white"
                    : "border-zinc-200 bg-surface text-zinc-600 hover:border-brand-300 hover:text-brand-700",
                )}
              >
                {c.name}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs tabular-nums",
                    active ? "bg-white/25" : "bg-zinc-100 text-zinc-500",
                  )}
                >
                  {fa(c.open_count)}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-zinc-500">
        <p>
          <span className="font-bold text-zinc-900">{fa(jobs.length)}</span>{" "}
          موقعیت شغلی {filtered ? "مطابق فیلترهای شما" : "فعال"}
        </p>
        {filtered && (
          <Link
            href="/"
            scroll={false}
            className="font-medium text-brand-700 hover:underline"
          >
            حذف فیلترها
          </Link>
        )}
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-5" />}
          title={
            filtered
              ? "موقعیتی با این فیلترها پیدا نشد"
              : "در حال حاضر موقعیت شغلی فعالی نداریم"
          }
          action={
            filtered ? (
              <Link href="/" scroll={false} className="btn btn-outline">
                حذف فیلترها
              </Link>
            ) : undefined
          }
        >
          {filtered
            ? "دسته دیگری را امتحان کنید یا بعضی فیلترها را بردارید."
            : `لطفاً به‌زودی دوباره سر بزنید؛ موقعیت‌های جدید ${SITE.name} مرتب منتشر می‌شوند.`}
        </EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {!filtered && <JsonLd data={jobListJsonLd(jobs)} />}
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}

function PositionsSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="skeleton h-[68px] rounded-2xl" />
      <div className="flex gap-2">
        {[96, 120, 104, 88].map((w) => (
          <div
            key={w}
            className="skeleton h-9 rounded-full"
            style={{ width: w }}
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card p-6">
            <div className="skeleton h-5 w-28 rounded-full" />
            <div className="skeleton mt-4 h-6 w-2/3" />
            <div className="skeleton mt-3 h-4 w-full" />
            <div className="skeleton mt-6 h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

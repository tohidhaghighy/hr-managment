import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Briefcase,
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  GraduationCap,
  Laptop,
  LockKeyhole,
  MapPin,
  Users,
} from "lucide-react";
import { ApplyForm } from "@/features/applications/components/apply-form";
import { jobLabels } from "@/features/jobs/components/job-card";
import { RichText } from "@/components/ui/rich-text";
import { Badge } from "@/components/ui";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE } from "@/config/site";
import { getJobBySlug } from "@/features/jobs/queries";
import {
  isJobOpen,
  jobPath,
  jobPostingJsonLd,
} from "@/features/jobs/structured-data";
import { plainText } from "@/lib/rich-text";
import { breadcrumbJsonLd } from "@/lib/seo";
import { requestTime } from "@/lib/request-time";
import { deadlineLabel, fa, formatDate, formatDateTime } from "@/lib/utils";

type Props = PageProps<"/jobs/[slug]">;

// A page that sets its own Open Graph data must name the share image again.
const shareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE.latinName} Careers`,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const now = await requestTime();
  const job = getJobBySlug(slug);
  if (!job || job.status === "draft") {
    return {
      title: "موقعیت شغلی پیدا نشد",
      robots: { index: false, follow: false },
    };
  }

  const place =
    job.work_mode === "remote"
      ? " (دورکاری)"
      : job.location
        ? ` در ${job.location}`
        : "";
  const title = `استخدام ${job.title}${place}`;
  const description = job.summary || plainText(job.description).slice(0, 160);
  const url = jobPath(job);
  const { type, mode, level } = jobLabels(job);

  return {
    title,
    description,
    keywords: [
      job.title,
      `استخدام ${job.title}`,
      job.category_name,
      job.location,
      type,
      mode,
      level,
      ...SITE.keywords,
    ].filter((k): k is string => Boolean(k)),
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: SITE.name,
      locale: SITE.locale,
      publishedTime: job.created_at,
      modifiedTime: job.updated_at,
      expirationTime: job.expires_at,
      section: job.category_name ?? undefined,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage.url],
    },
    // Closed or expired positions stay reachable but leave the index.
    robots: isJobOpen(job, now) ? undefined : { index: false, follow: true },
  };
}

export default function JobPage({ params }: Props) {
  return (
    <Suspense fallback={<JobSkeleton />}>
      <JobDetail params={params} />
    </Suspense>
  );
}

async function JobDetail({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const now = await requestTime();
  const job = getJobBySlug(slug);
  // Drafts are only visible in the admin area.
  if (!job || job.status === "draft") notFound();

  const open = isJobOpen(job, now);
  const { type, mode, level, salary } = jobLabels(job);

  const facts = [
    { icon: MapPin, label: "محل کار", value: job.location || "—" },
    { icon: Laptop, label: "شیوه کار", value: mode },
    { icon: Briefcase, label: "نوع همکاری", value: type },
    { icon: GraduationCap, label: "سطح تجربه", value: level },
    ...(salary ? [{ icon: Banknote, label: "حقوق", value: salary }] : []),
    { icon: Users, label: "تعداد مورد نیاز", value: `${fa(job.openings)} نفر` },
    {
      icon: CalendarDays,
      label: "تاریخ انتشار",
      value: formatDate(job.created_at),
    },
    {
      icon: CalendarClock,
      label: "مهلت ارسال درخواست",
      value: formatDateTime(job.expires_at),
    },
  ];

  const sections = [
    ["درباره این موقعیت", job.description],
    ["شرح وظایف", job.responsibilities],
    ["شرایط احراز", job.requirements],
    ["مزایا و تسهیلات", job.benefits],
  ].filter(([, body]) => plainText(body));

  return (
    <article>
      {/* Structured data: Google for Jobs needs it only while the role is open. */}
      {open && <JsonLd data={jobPostingJsonLd(job)} />}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: SITE.tagline, path: "/" },
          { name: job.title, path: jobPath(job) },
        ])}
      />

      <header className="hero-bg relative isolate overflow-hidden border-b border-zinc-200/70">
        <div className="hero-grid absolute inset-0 -z-10" />
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:pt-12 sm:pb-16">
          <nav
            aria-label="مسیر صفحه"
            className="flex items-center gap-1.5 text-sm text-zinc-500"
          >
            <Link
              href="/#positions"
              className="transition hover:text-brand-700"
            >
              موقعیت‌های شغلی
            </Link>
            <ChevronLeft className="size-3.5" />
            <span aria-current="page" className="truncate text-zinc-800">
              {job.title}
            </span>
          </nav>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                {job.category_name && (
                  <Badge tone="brand">{job.category_name}</Badge>
                )}
                <Badge tone={open ? "neutral" : "red"}>
                  {open ? deadlineLabel(job.expires_at, now) : "بسته‌شده"}
                </Badge>
              </div>
              <h1 className="mt-4 text-3xl leading-[1.4] font-extrabold text-balance text-zinc-900 sm:text-5xl sm:leading-[1.35]">
                {job.title}
              </h1>
              {job.summary && (
                <p className="mt-4 text-lg leading-9 text-zinc-600">
                  {job.summary}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600">
                {job.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="size-4 text-orange-500" />
                    {job.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  <Briefcase className="size-4 text-orange-500" />
                  {type}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Laptop className="size-4 text-orange-500" />
                  {mode}
                </span>
              </div>
            </div>
            {open && (
              <a href="#apply" className="btn btn-lg btn-brand">
                ارسال درخواست همکاری
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0 space-y-10">
          {sections.map(([heading, body]) => (
            <section key={heading}>
              <h2 className="text-xl font-bold text-zinc-900">{heading}</h2>
              <div className="mt-4">
                <RichText text={body} />
              </div>
            </section>
          ))}

          <section id="apply" className="card overflow-hidden">
            <div className="border-b border-zinc-100 bg-zinc-50/70 px-6 py-5 sm:px-8">
              <h2 className="text-xl font-bold text-zinc-900">
                فرم درخواست همکاری
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                تکمیل فرم حدود سه دقیقه زمان می‌برد. پر کردن موارد ستاره‌دار{" "}
                <span className="text-red-500">*</span> الزامی است.
              </p>
            </div>
            {open ? (
              <ApplyForm jobId={job.id} jobTitle={job.title} />
            ) : (
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-zinc-100 text-zinc-500">
                  <LockKeyhole className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-zinc-900">
                  این موقعیت شغلی دیگر درخواست نمی‌پذیرد
                </h3>
                <p className="mt-1.5 max-w-sm text-sm leading-7 text-zinc-500">
                  مهلت ارسال درخواست به پایان رسیده یا این موقعیت تکمیل شده است.
                  سایر موقعیت‌های شغلی فعال را ببینید.
                </p>
                <Link href="/#positions" className="btn btn-outline mt-6">
                  <ArrowRight className="size-4" />
                  مشاهده موقعیت‌های فعال
                </Link>
              </div>
            )}
          </section>
        </div>

        <aside>
          <div className="card sticky top-24 p-6">
            <h2 className="text-sm font-bold text-zinc-900">
              خلاصه موقعیت شغلی
            </h2>
            <dl className="mt-5 space-y-4">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-zinc-500">{label}</dt>
                    <dd className="mt-0.5 text-sm font-medium text-zinc-900">
                      {value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
            {open ? (
              <a href="#apply" className="btn btn-brand mt-6 w-full">
                ارسال درخواست
              </a>
            ) : (
              <div className="mt-6">
                <Badge tone="red" dot>
                  پذیرش درخواست بسته شده
                </Badge>
              </div>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}

function JobSkeleton() {
  return (
    <div aria-hidden>
      <div className="hero-bg border-b border-zinc-200/70">
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-16">
          <div className="skeleton h-4 w-48" />
          <div className="skeleton mt-10 h-6 w-32 rounded-full" />
          <div className="skeleton mt-5 h-11 w-2/3" />
          <div className="skeleton mt-5 h-5 w-1/2" />
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-11/12" />
          <div className="skeleton h-4 w-4/5" />
        </div>
        <div className="skeleton h-80 rounded-2xl" />
      </div>
    </div>
  );
}

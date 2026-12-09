import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Download,
  Eye,
  FileText,
  Globe,
  Link2,
  Mail,
  MapPin,
  Phone,
  Trash2,
} from "lucide-react";
import { deleteApplicationAction } from "@/features/applications/actions";
import { ReviewForm } from "@/features/applications/components/review-form";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  ApplicationStatusBadge,
} from "@/features/applications/components/application-status-badge";
import { requireAdmin } from "@/features/auth/session";
import { getApplication } from "@/features/applications/queries";
import { applicationRef, fa, formatBytes, formatDateTime, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "جزئیات درخواست" };

type Props = PageProps<"/admin/applications/[id]">;

export default function ApplicationPage({ params }: Props) {
  return (
    <>
      <Link
        href="/admin/applications"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-brand-700"
      >
        <ArrowRight className="size-4" />
        همه درخواست‌ها
      </Link>
      <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
        <ApplicationDetail params={params} />
      </Suspense>
    </>
  );
}

const safeUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : null);

const contactClass =
  "flex items-center gap-3 rounded-xl border border-zinc-200 px-4 py-3 text-sm transition hover:border-brand-300 hover:bg-brand-50";

async function ApplicationDetail({ params }: { params: Props["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const application = /^\d+$/.test(id) ? getApplication(Number(id)) : undefined;
  if (!application) notFound();
  const a = application;

  const linkedin = safeUrl(a.linkedin_url);
  const portfolio = safeUrl(a.portfolio_url);
  const isPdf = a.resume_mime === "application/pdf";

  const details = [
    ["عنوان شغلی فعلی", a.current_title],
    ["سابقه کار", a.years_experience === null ? "" : `${fa(a.years_experience)} سال`],
    ["حقوق درخواستی", a.expected_salary],
    ["زمان آمادگی برای شروع", a.available_from],
    ["نحوه آشنایی", a.source],
  ].filter(([, value]) => value);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        <section className="card p-6">
          <div className="flex flex-wrap items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-100 text-lg font-bold text-brand-700">
              {initials(a.full_name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-extrabold text-zinc-900">{a.full_name}</h1>
                <ApplicationStatusBadge status={a.status} />
              </div>
              <p className="mt-1.5 text-sm leading-7 text-zinc-500">
                درخواست برای{" "}
                <Link
                  href={`/admin/jobs/${a.job_id}/edit`}
                  className="font-semibold text-zinc-900 hover:text-brand-700"
                >
                  {a.job_title}
                </Link>{" "}
                · {formatDateTime(a.created_at)} ·{" "}
                <span dir="ltr" className="font-mono text-xs">
                  {applicationRef(a.id)}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a href={`mailto:${a.email}`} className={contactClass}>
              <Mail className="size-4 shrink-0 text-orange-500" />
              <span dir="ltr" className="truncate text-zinc-900">
                {a.email}
              </span>
            </a>
            <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`} className={contactClass}>
              <Phone className="size-4 shrink-0 text-orange-500" />
              <span dir="ltr" className="truncate text-zinc-900">
                {a.phone}
              </span>
            </a>
            {a.location && (
              <div className="flex items-center gap-3 rounded-xl border border-zinc-200 px-4 py-3 text-sm">
                <MapPin className="size-4 shrink-0 text-orange-500" />
                <span className="truncate text-zinc-900">{a.location}</span>
              </div>
            )}
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className={contactClass}>
                <Link2 className="size-4 shrink-0 text-orange-500" />
                <span className="truncate text-zinc-900">پروفایل لینکدین</span>
              </a>
            )}
            {portfolio && (
              <a href={portfolio} target="_blank" rel="noopener noreferrer" className={contactClass}>
                <Globe className="size-4 shrink-0 text-orange-500" />
                <span dir="ltr" className="truncate text-zinc-900">
                  {portfolio.replace(/^https?:\/\//i, "")}
                </span>
              </a>
            )}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-bold text-zinc-900">رزومه</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-zinc-50 p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-brand-700 shadow-card">
              <FileText className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p dir="auto" className="truncate text-sm font-semibold text-zinc-900">
                {a.resume_name}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">{formatBytes(a.resume_size)}</p>
            </div>
            <div className="flex gap-2">
              {isPdf && (
                <a
                  href={`/api/resumes/${a.id}?inline=1`}
                  target="_blank"
                  className="btn btn-sm btn-outline"
                >
                  <Eye className="size-4" />
                  پیش‌نمایش
                </a>
              )}
              <a href={`/api/resumes/${a.id}`} className="btn btn-sm btn-brand">
                <Download className="size-4" />
                دریافت فایل
              </a>
            </div>
          </div>
        </section>

        {details.length > 0 && (
          <section className="card p-6">
            <h2 className="font-bold text-zinc-900">جزئیات</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-zinc-500">{label}</dt>
                  <dd className="mt-1 text-sm font-semibold text-zinc-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="card p-6">
          <h2 className="font-bold text-zinc-900">توضیحات متقاضی</h2>
          {a.cover_letter ? (
            <p className="mt-4 text-sm leading-8 whitespace-pre-wrap text-zinc-700">
              {a.cover_letter}
            </p>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">توضیحی ثبت نشده است.</p>
          )}
        </section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-8">
        <section className="card p-6">
          <h2 className="mb-5 font-bold text-zinc-900">بررسی و ارزیابی</h2>
          <ReviewForm id={a.id} status={a.status} rating={a.rating} notes={a.notes} />
          <p className="mt-5 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
            آخرین به‌روزرسانی: {formatDateTime(a.updated_at)}
          </p>
        </section>

        <section className="card p-6">
          <h2 className="font-bold text-zinc-900">حذف درخواست</h2>
          <p className="mt-1.5 mb-4 text-sm leading-6 text-zinc-500">
            اطلاعات متقاضی و فایل رزومه برای همیشه پاک می‌شود.
          </p>
          <form action={deleteApplicationAction}>
            <input type="hidden" name="id" value={a.id} />
            <SubmitButton
              className="btn btn-danger"
              confirm={`درخواست «${a.full_name}» برای همیشه حذف شود؟`}
            >
              <Trash2 className="size-4" />
              حذف
            </SubmitButton>
          </form>
        </section>
      </aside>
    </div>
  );
}

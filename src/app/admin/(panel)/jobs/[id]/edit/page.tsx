import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Users } from "lucide-react";
import { JobForm } from "@/features/jobs/components/job-form";
import { PageHeader } from "@/components/admin/page-parts";
import { requireAdmin } from "@/features/auth/session";
import { getJobById } from "@/features/jobs/queries";
import { listCategories } from "@/features/categories/queries";
import { sanitizeRich } from "@/lib/rich-text";

export const metadata: Metadata = { title: "ویرایش موقعیت شغلی" };

type Props = PageProps<"/admin/jobs/[id]/edit">;

export default function EditJobPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="ویرایش موقعیت شغلی" />
          <div className="skeleton h-96 rounded-2xl" />
        </>
      }
    >
      <EditJob params={params} />
    </Suspense>
  );
}

async function EditJob({ params }: { params: Props["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const job = /^\d+$/.test(id) ? getJobById(Number(id)) : undefined;
  if (!job) notFound();

  return (
    <>
      <PageHeader
        title="ویرایش موقعیت شغلی"
        description={job.title}
        actions={
          <>
            <Link href={`/admin/applications?job=${job.id}`} className="btn btn-outline">
              <Users className="size-4" />
              درخواست‌ها
            </Link>
            {job.status !== "draft" && (
              <Link href={`/jobs/${job.slug}`} target="_blank" className="btn btn-outline">
                <ExternalLink className="size-4" />
                مشاهده در سایت
              </Link>
            )}
          </>
        }
      />
      <JobForm
        key={job.updated_at}
        categories={listCategories().map(({ id, name }) => ({ id, name }))}
        initial={{
          id: job.id,
          title: job.title,
          categoryId: job.category_id === null ? "" : String(job.category_id),
          summary: job.summary,
          // Older plain-text entries are converted to editor HTML here.
          description: sanitizeRich(job.description),
          responsibilities: sanitizeRich(job.responsibilities),
          requirements: sanitizeRich(job.requirements),
          benefits: sanitizeRich(job.benefits),
          location: job.location,
          workMode: job.work_mode,
          employmentType: job.employment_type,
          experienceLevel: job.experience_level,
          salaryMin: job.salary_min === null ? "" : String(job.salary_min),
          salaryMax: job.salary_max === null ? "" : String(job.salary_max),
          salaryCurrency: job.salary_currency,
          salaryPeriod: job.salary_period,
          openings: String(job.openings),
          status: job.status,
          expiresAt: job.expires_at,
        }}
      />
    </>
  );
}

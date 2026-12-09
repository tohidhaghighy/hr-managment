import { Suspense } from "react";
import type { Metadata } from "next";
import { JobForm } from "@/features/jobs/components/job-form";
import { PageHeader } from "@/components/admin/page-parts";
import { requireAdmin } from "@/features/auth/session";
import { listCategories } from "@/features/categories/queries";
import { requestTime } from "@/lib/request-time";

export const metadata: Metadata = { title: "موقعیت شغلی جدید" };

export default function NewJobPage() {
  return (
    <>
      <PageHeader
        title="موقعیت شغلی جدید"
        description="مشخصات موقعیت را وارد کنید و زمان پایان پذیرش درخواست را تعیین کنید."
      />
      <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
        <NewJob />
      </Suspense>
    </>
  );
}

async function NewJob() {
  await requireAdmin();
  // Sensible default: applications stay open for 30 days.
  const expiresAt = new Date((await requestTime()) + 30 * 86400000).toISOString();
  const categories = listCategories();

  return (
    <JobForm
      categories={categories.map(({ id, name }) => ({ id, name }))}
      initial={{
        title: "",
        categoryId: "",
        summary: "",
        description: "",
        responsibilities: "",
        requirements: "",
        benefits: "",
        location: "",
        workMode: "onsite",
        employmentType: "full_time",
        experienceLevel: "mid",
        salaryMin: "",
        salaryMax: "",
        salaryCurrency: "IRT",
        salaryPeriod: "month",
        openings: "1",
        status: "published",
        expiresAt,
      }}
    />
  );
}

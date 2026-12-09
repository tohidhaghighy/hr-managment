"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { type FormState, longText, optionalInt, snapshot, text } from "@/lib/form";
import { plainText, sanitizeRich } from "@/lib/rich-text";
import { isKeyOf } from "@/lib/utils";
import { execute, queryAll, queryOne } from "@/server/db";
import { refreshAll, removeResumes, uniqueSlug } from "@/server/mutations";
import {
  CURRENCIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  JOB_STATUSES,
  SALARY_PERIODS,
  WORK_MODES,
} from "./constants";

export async function saveJobAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const values = snapshot(formData);

  const idRaw = text(formData, "id", 12);
  const id = idRaw ? Number(idRaw) : null;

  const title = text(formData, "title", 140);
  const summary = text(formData, "summary", 240);
  // Editor output is HTML: keep only the allow-listed formatting tags.
  const description = sanitizeRich(longText(formData, "description", 30000));
  const responsibilities = sanitizeRich(longText(formData, "responsibilities", 30000));
  const requirements = sanitizeRich(longText(formData, "requirements", 30000));
  const benefits = sanitizeRich(longText(formData, "benefits", 30000));
  const location = text(formData, "location", 120);
  const workMode = text(formData, "workMode", 20);
  const employmentType = text(formData, "employmentType", 20);
  const experienceLevel = text(formData, "experienceLevel", 20);
  const salaryMin = optionalInt(text(formData, "salaryMin", 12));
  const salaryMax = optionalInt(text(formData, "salaryMax", 12));
  const salaryCurrency = text(formData, "salaryCurrency", 3);
  const salaryPeriod = text(formData, "salaryPeriod", 10);
  const openings = optionalInt(text(formData, "openings", 4));
  const status = text(formData, "status", 12);
  const expiresRaw = text(formData, "expiresAt", 40);
  const categoryRaw = text(formData, "categoryId", 12);

  const errors: Record<string, string> = {};

  if (title.length < 3) errors.title = "عنوان باید حداقل ۳ حرف باشد.";
  if (plainText(description).length < 20)
    errors.description = "توضیحات باید حداقل ۲۰ حرف باشد.";
  if (!isKeyOf(WORK_MODES, workMode)) errors.workMode = "شیوه کار را انتخاب کنید.";
  if (!isKeyOf(EMPLOYMENT_TYPES, employmentType))
    errors.employmentType = "نوع همکاری را انتخاب کنید.";
  if (!isKeyOf(EXPERIENCE_LEVELS, experienceLevel))
    errors.experienceLevel = "سطح تجربه را انتخاب کنید.";
  if (!isKeyOf(JOB_STATUSES, status)) errors.status = "وضعیت را انتخاب کنید.";
  if (!isKeyOf(CURRENCIES, salaryCurrency))
    errors.salaryCurrency = "واحد پول را انتخاب کنید.";
  if (!isKeyOf(SALARY_PERIODS, salaryPeriod))
    errors.salaryPeriod = "دوره پرداخت را انتخاب کنید.";

  if (salaryMin !== null && (Number.isNaN(salaryMin) || salaryMin < 0))
    errors.salaryMin = "عدد مثبت وارد کنید.";
  if (salaryMax !== null && (Number.isNaN(salaryMax) || salaryMax < 0))
    errors.salaryMax = "عدد مثبت وارد کنید.";
  if (
    !errors.salaryMin &&
    !errors.salaryMax &&
    salaryMin !== null &&
    salaryMax !== null &&
    salaryMax < salaryMin
  )
    errors.salaryMax = "حداکثر باید از حداقل بیشتر باشد.";

  if (openings === null || Number.isNaN(openings) || openings < 1 || openings > 999)
    errors.openings = "عددی بین ۱ تا ۹۹۹ وارد کنید.";

  const expires = new Date(expiresRaw);
  if (!expiresRaw || Number.isNaN(expires.getTime())) {
    errors.expiresAt = "زمان انقضای آگهی را مشخص کنید.";
  } else if (status === "published" && expires.getTime() <= Date.now()) {
    errors.expiresAt = "زمان انقضای آگهی منتشرشده باید در آینده باشد.";
  }

  let categoryId: number | null = null;
  if (categoryRaw) {
    categoryId = Number(categoryRaw);
    if (!queryOne("SELECT 1 FROM categories WHERE id = ?", categoryId))
      errors.categoryId = "یکی از دسته‌بندی‌های موجود را انتخاب کنید.";
  }

  if (id !== null && !queryOne("SELECT 1 FROM jobs WHERE id = ?", id)) {
    return { ok: false, values, message: "این موقعیت شغلی دیگر وجود ندارد." };
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      values,
      message: "لطفاً موارد مشخص‌شده را اصلاح کنید.",
    };
  }

  const now = new Date().toISOString();
  const fields = [
    title,
    categoryId,
    summary,
    description,
    responsibilities,
    requirements,
    benefits,
    location,
    workMode,
    employmentType,
    experienceLevel,
    salaryMin,
    salaryMax,
    salaryCurrency,
    salaryPeriod,
    openings,
    status,
    expires.toISOString(),
  ];

  if (id === null) {
    execute(
      `INSERT INTO jobs (
         title, category_id, summary, description, responsibilities,
         requirements, benefits, location, work_mode, employment_type,
         experience_level, salary_min, salary_max, salary_currency,
         salary_period, openings, status, expires_at, slug, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ...fields,
      uniqueSlug("jobs", title, "job"),
      now,
      now,
    );
  } else {
    execute(
      `UPDATE jobs SET
         title = ?, category_id = ?, summary = ?, description = ?,
         responsibilities = ?, requirements = ?, benefits = ?, location = ?,
         work_mode = ?, employment_type = ?, experience_level = ?,
         salary_min = ?, salary_max = ?, salary_currency = ?, salary_period = ?,
         openings = ?, status = ?, expires_at = ?, updated_at = ?
       WHERE id = ?`,
      ...fields,
      now,
      id,
    );
  }

  refreshAll();
  redirect(`/admin/jobs?notice=${id === null ? "created" : "updated"}`);
}

export async function setJobStatusAction(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id", 12));
  const status = text(formData, "status", 12);
  if (!Number.isInteger(id) || !isKeyOf(JOB_STATUSES, status)) return;
  execute(
    "UPDATE jobs SET status = ?, updated_at = ? WHERE id = ?",
    status,
    new Date().toISOString(),
    id,
  );
  refreshAll();
}

export async function deleteJobAction(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id", 12));
  if (!Number.isInteger(id)) return;
  const resumes = queryAll<{ resume_file: string }>(
    "SELECT resume_file FROM applications WHERE job_id = ?",
    id,
  );
  execute("DELETE FROM jobs WHERE id = ?", id);
  await removeResumes(resumes.map((r) => r.resume_file));
  refreshAll();
  redirect("/admin/jobs?notice=deleted");
}

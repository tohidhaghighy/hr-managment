"use server";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import {
  REFERRAL_SOURCES,
  RESUME_EXTENSIONS,
  RESUME_MAX_BYTES,
} from "@/features/applications/constants";
import { UPLOAD_DIR, execute, queryOne } from "@/server/db";
import {
  type FormState,
  isHttpUrl,
  longText,
  optionalInt,
  snapshot,
  text,
  toLatinDigits,
} from "@/lib/form";
import { applicationRef } from "@/lib/utils";

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/** Checks the file's leading bytes against what its extension claims. */
function matchesSignature(ext: string, bytes: Buffer) {
  if (ext === ".pdf") return bytes.subarray(0, 5).toString("latin1") === "%PDF-";
  if (ext === ".docx") return bytes[0] === 0x50 && bytes[1] === 0x4b; // zip
  if (ext === ".doc")
    return bytes.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]));
  return false;
}

export async function submitApplication(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = snapshot(formData);
  const fail = (errors: Record<string, string>, message?: string): FormState => ({
    ok: false,
    errors,
    values,
    message: message ?? "لطفاً موارد مشخص‌شده را اصلاح کنید و دوباره تلاش کنید.",
  });

  // Honeypot: real people never fill this hidden field.
  if (text(formData, "company_website")) {
    return { ok: true, reference: applicationRef(0) };
  }

  const jobId = Number(text(formData, "jobId"));
  const job = Number.isInteger(jobId)
    ? queryOne<{ id: number; slug: string; status: string; expires_at: string }>(
        "SELECT id, slug, status, expires_at FROM jobs WHERE id = ?",
        jobId,
      )
    : undefined;

  if (!job || job.status !== "published" || job.expires_at <= new Date().toISOString()) {
    return fail({}, "این موقعیت شغلی دیگر درخواست نمی‌پذیرد.");
  }

  const fullName = text(formData, "fullName", 120);
  const email = text(formData, "email", 200).toLowerCase();
  const phone = toLatinDigits(text(formData, "phone", 40));
  const location = text(formData, "location", 120);
  const currentTitle = text(formData, "currentTitle", 120);
  const yearsRaw = text(formData, "yearsExperience", 4);
  const linkedin = text(formData, "linkedinUrl", 300);
  const portfolio = text(formData, "portfolioUrl", 300);
  const expectedSalary = text(formData, "expectedSalary", 80);
  const availableFrom = text(formData, "availableFrom", 60);
  const source = text(formData, "source", 60);
  const coverLetter = longText(formData, "coverLetter", 5000);
  const consent = formData.get("consent") === "on";
  const resume = formData.get("resume");

  const errors: Record<string, string> = {};

  if (fullName.length < 2) errors.fullName = "نام و نام خانوادگی را وارد کنید.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    errors.email = "ایمیل معتبر وارد کنید.";
  if (!/^[+()\d\s.-]{7,}$/.test(phone))
    errors.phone = "شماره موبایل معتبر وارد کنید.";

  const years = optionalInt(yearsRaw);
  if (years !== null && (Number.isNaN(years) || years < 0 || years > 60))
    errors.yearsExperience = "عددی بین ۰ تا ۶۰ وارد کنید.";

  if (linkedin && !isHttpUrl(linkedin))
    errors.linkedinUrl = "نشانی کامل را با https:// وارد کنید.";
  if (portfolio && !isHttpUrl(portfolio))
    errors.portfolioUrl = "نشانی کامل را با https:// وارد کنید.";
  if (source && !(REFERRAL_SOURCES as readonly string[]).includes(source))
    errors.source = "یکی از گزینه‌ها را انتخاب کنید.";
  if (!consent)
    errors.consent = "برای ثبت درخواست، موافقت شما لازم است.";

  let ext = "";
  let bytes: Buffer | null = null;
  if (!(resume instanceof File) || resume.size === 0) {
    errors.resume = "فایل رزومه را پیوست کنید.";
  } else {
    ext = path.extname(resume.name).toLowerCase();
    if (!(RESUME_EXTENSIONS as readonly string[]).includes(ext)) {
      errors.resume = "فایل رزومه باید PDF، DOC یا DOCX باشد.";
    } else if (resume.size > RESUME_MAX_BYTES) {
      errors.resume = "حجم فایل رزومه نباید بیشتر از ۵ مگابایت باشد.";
    } else {
      bytes = Buffer.from(await resume.arrayBuffer());
      if (!matchesSignature(ext, bytes)) {
        errors.resume = "این فایل یک سند PDF یا Word معتبر نیست.";
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    if (errors.resume === undefined && resume instanceof File && resume.size > 0) {
      errors.resume = "لطفاً فایل رزومه را دوباره پیوست کنید.";
    }
    return fail(errors);
  }

  const duplicate = queryOne<{ id: number }>(
    "SELECT id FROM applications WHERE job_id = ? AND email = ?",
    job.id,
    email,
  );
  if (duplicate) {
    return fail(
      { email: "با این ایمیل قبلاً برای این موقعیت درخواست ثبت شده است." },
      "شما قبلاً برای این موقعیت شغلی درخواست داده‌اید.",
    );
  }

  const storedName = `${randomUUID()}${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, storedName), bytes!);

  const now = new Date().toISOString();
  let id: number;
  try {
    id = execute(
      `INSERT INTO applications (
         job_id, full_name, email, phone, location, current_title,
         years_experience, linkedin_url, portfolio_url, expected_salary,
         available_from, source, cover_letter, resume_file, resume_name,
         resume_mime, resume_size, status, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
      job.id,
      fullName,
      email,
      phone,
      location,
      currentTitle,
      years,
      linkedin,
      portfolio,
      expectedSalary,
      availableFrom,
      source,
      coverLetter,
      storedName,
      path.basename((resume as File).name).slice(0, 200),
      MIME_BY_EXT[ext],
      bytes!.length,
      now,
      now,
    ).lastInsertRowid;
  } catch (error) {
    await fs.rm(path.join(UPLOAD_DIR, storedName), { force: true });
    throw error;
  }

  revalidatePath("/admin", "layout");
  return { ok: true, reference: applicationRef(id) };
}

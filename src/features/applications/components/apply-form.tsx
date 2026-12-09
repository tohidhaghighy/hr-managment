"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CircleAlert,
  CircleCheckBig,
  FileText,
  LoaderCircle,
  Send,
  UploadCloud,
  X,
} from "lucide-react";
import { submitApplication } from "@/features/applications/submit-application";
import { Field } from "@/components/ui";
import {
  REFERRAL_SOURCES,
  RESUME_EXTENSIONS,
  RESUME_MAX_BYTES,
} from "@/features/applications/constants";
import { EMPTY_STATE, type FormState } from "@/lib/form";
import { cn, formatBytes } from "@/lib/utils";

type Picked = { name: string; size: number; error?: string };

function checkFile(file: File): Picked {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  let error: string | undefined;
  if (!(RESUME_EXTENSIONS as readonly string[]).includes(ext))
    error = "فایل رزومه باید PDF، DOC یا DOCX باشد.";
  else if (file.size > RESUME_MAX_BYTES)
    error = "حجم فایل رزومه نباید بیشتر از ۵ مگابایت باشد.";
  return { name: file.name, size: file.size, error };
}

export function ApplyForm({
  jobId,
  jobTitle,
}: {
  jobId: number;
  jobTitle: string;
}) {
  const [picked, setPicked] = useState<Picked | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);

  const [state, formAction, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await submitApplication(prev, formData);
      // The browser clears the file input after every submission.
      if (!result.ok) setPicked(null);
      return result;
    },
    EMPTY_STATE,
  );

  useEffect(() => {
    if (state.ok || state.message) {
      feedback.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [state]);

  if (state.ok) {
    return (
      <div ref={feedback} className="px-6 py-12 text-center sm:px-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-100 text-brand-700">
          <CircleCheckBig className="size-7" />
        </span>
        <h3 className="mt-5 text-xl font-bold text-zinc-900">
          درخواست شما با موفقیت ثبت شد
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-zinc-600">
          از اینکه برای موقعیت «{jobTitle}» درخواست دادید سپاسگزاریم. تیم منابع
          انسانی درخواست شما را بررسی می‌کند و نتیجه از طریق ایمیل یا تماس تلفنی
          به شما اطلاع داده می‌شود.
        </p>
        {state.reference && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-1.5 text-sm text-zinc-600">
            کد پیگیری
            <span dir="ltr" className="font-mono font-semibold text-zinc-900">
              {state.reference}
            </span>
          </p>
        )}
        <div className="mt-8">
          <Link href="/#positions" className="btn btn-outline">
            مشاهده سایر موقعیت‌های شغلی
          </Link>
        </div>
      </div>
    );
  }

  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const resumeError = picked?.error ?? errors.resume;

  const input = (name: string) => ({
    id: name,
    name,
    defaultValue: values[name] ?? "",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: "input",
  });

  return (
    <form action={formAction} className="space-y-8 p-6 sm:p-8">
      <input type="hidden" name="jobId" value={jobId} />
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div className="hidden" aria-hidden>
        <label>
          Company website
          <input
            type="text"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>

      <div ref={feedback}>
        {state.message && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {state.message}
          </div>
        )}
      </div>

      {/* Re-created after a failed submit so every field shows what was sent. */}
      <div key={JSON.stringify(state.values ?? null)} className="space-y-8">
        <fieldset className="space-y-5">
          <legend className="text-sm font-bold text-brand-700">
            اطلاعات فردی
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="نام و نام خانوادگی"
              htmlFor="fullName"
              error={errors.fullName}
              required
            >
              <input
                {...input("fullName")}
                required
                autoComplete="name"
                placeholder="مثلاً سارا احمدی"
              />
            </Field>
            <Field label="ایمیل" htmlFor="email" error={errors.email} required>
              <input
                {...input("email")}
                type="email"
                dir="ltr"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </Field>
            <Field
              label="شماره موبایل"
              htmlFor="phone"
              error={errors.phone}
              required
            >
              <input
                {...input("phone")}
                type="tel"
                dir="ltr"
                required
                autoComplete="tel"
                placeholder="0912 000 0000"
              />
            </Field>
            <Field
              label="شهر محل سکونت"
              htmlFor="location"
              error={errors.location}
            >
              <input
                {...input("location")}
                autoComplete="address-level2"
                placeholder="مثلاً تهران"
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="text-sm font-bold text-brand-700">
            سوابق کاری
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="عنوان شغلی فعلی"
              htmlFor="currentTitle"
              error={errors.currentTitle}
            >
              <input
                {...input("currentTitle")}
                autoComplete="organization-title"
                placeholder="مثلاً برنامه‌نویس فرانت‌اند"
              />
            </Field>
            <Field
              label="سابقه کار (سال)"
              htmlFor="yearsExperience"
              error={errors.yearsExperience}
            >
              <input
                {...input("yearsExperience")}
                dir="ltr"
                inputMode="numeric"
                maxLength={2}
                placeholder="4"
              />
            </Field>
            <Field
              label="نشانی لینکدین"
              htmlFor="linkedinUrl"
              error={errors.linkedinUrl}
            >
              <input
                {...input("linkedinUrl")}
                type="url"
                dir="ltr"
                placeholder="https://linkedin.com/in/…"
              />
            </Field>
            <Field
              label="نمونه‌کار / گیت‌هاب"
              htmlFor="portfolioUrl"
              error={errors.portfolioUrl}
            >
              <input
                {...input("portfolioUrl")}
                type="url"
                dir="ltr"
                placeholder="https://…"
              />
            </Field>
            <Field
              label="حقوق درخواستی"
              htmlFor="expectedSalary"
              error={errors.expectedSalary}
            >
              <input
                {...input("expectedSalary")}
                placeholder="مثلاً ۶۰ میلیون تومان ماهانه"
              />
            </Field>
            <Field
              label="زمان آمادگی برای شروع"
              htmlFor="availableFrom"
              error={errors.availableFrom}
            >
              <input
                {...input("availableFrom")}
                maxLength={60}
                placeholder="مثلاً از اول ماه آینده"
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="text-sm font-bold text-brand-700">مدارک</legend>

          <div>
            <span className="label">
              فایل رزومه<span className="ms-0.5 text-red-500">*</span>
            </span>
            <label
              htmlFor="resume"
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                const files = event.dataTransfer.files;
                if (files.length && fileInput.current) {
                  fileInput.current.files = files;
                  setPicked(checkFile(files[0]));
                }
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition",
                dragging
                  ? "border-brand-500 bg-brand-50"
                  : resumeError
                    ? "border-red-300 bg-red-50/40"
                    : "border-zinc-300 bg-zinc-50/60 hover:border-brand-400 hover:bg-brand-50/50",
              )}
            >
              {picked && !picked.error ? (
                <span className="flex items-center gap-3 text-start">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                    <FileText className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span
                      dir="auto"
                      className="block max-w-64 truncate text-sm font-medium text-zinc-900"
                    >
                      {picked.name}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {formatBytes(picked.size)} · برای تغییر فایل کلیک کنید
                    </span>
                  </span>
                </span>
              ) : (
                <>
                  <UploadCloud className="size-8 text-orange-500" />
                  <span className="mt-3 text-sm font-medium text-zinc-900">
                    فایل رزومه را اینجا رها کنید یا{" "}
                    <span className="text-brand-700 underline underline-offset-4">
                      انتخاب کنید
                    </span>
                  </span>
                  <span className="mt-1.5 text-xs text-zinc-500">
                    PDF، DOC یا DOCX · حداکثر ۵ مگابایت
                  </span>
                </>
              )}
              <input
                ref={fileInput}
                id="resume"
                name="resume"
                type="file"
                required
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  setPicked(file ? checkFile(file) : null);
                }}
              />
            </label>
            {picked && !picked.error && (
              <button
                type="button"
                className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900"
                onClick={() => {
                  if (fileInput.current) fileInput.current.value = "";
                  setPicked(null);
                }}
              >
                <X className="size-3.5" /> حذف فایل
              </button>
            )}
            {resumeError && <p className="field-error">{resumeError}</p>}
          </div>

          <Field
            label="توضیحات / نامه پوششی"
            htmlFor="coverLetter"
            error={errors.coverLetter}
            hint="اختیاری — بنویسید چرا این موقعیت برای شما مناسب است."
          >
            <textarea {...input("coverLetter")} rows={6} maxLength={5000} />
          </Field>

          <Field
            label="از چه طریقی با این فرصت شغلی آشنا شدید؟"
            htmlFor="source"
            error={errors.source}
          >
            <select {...input("source")}>
              <option value="">انتخاب کنید</option>
              {REFERRAL_SOURCES.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </select>
          </Field>
        </fieldset>

        <div className="border-t border-zinc-100 pt-6">
          <div>
            <label className="flex items-start gap-3 text-sm leading-7 text-zinc-600">
              <input
                type="checkbox"
                name="consent"
                required
                defaultChecked={values.consent === "on"}
                className="mt-1.5 size-4 rounded border-zinc-300 accent-orange-600"
              />
              <span>
                موافقم که اطلاعات شخصی و رزومه من برای فرایند استخدام ذخیره و
                بررسی شود.<span className="text-red-500"> *</span>
              </span>
            </label>
            {errors.consent && <p className="field-error">{errors.consent}</p>}
          </div>
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={pending || Boolean(picked?.error)}
          className="btn btn-lg btn-brand w-full sm:w-auto"
        >
          {pending ? (
            <LoaderCircle className="size-4.5 animate-spin" />
          ) : (
            <Send className="size-4.5 -scale-x-100" />
          )}
          {pending ? "در حال ارسال…" : "ارسال درخواست"}
        </button>
      </div>
    </form>
  );
}

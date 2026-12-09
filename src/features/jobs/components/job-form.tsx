"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CircleAlert, LoaderCircle, Save } from "lucide-react";
import { saveJobAction } from "@/features/jobs/actions";
import { JalaliDateTimePicker } from "@/components/form/jalali-datetime-picker";
import { RichEditor } from "@/components/form/rich-editor";
import { Field } from "@/components/ui";
import {
  CURRENCIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  JOB_STATUSES,
  SALARY_PERIODS,
  WORK_MODES,
} from "@/features/jobs/constants";
import { EMPTY_STATE } from "@/lib/form";

export type JobFormValues = {
  id?: number;
  title: string;
  categoryId: string;
  summary: string;
  /** Rich text (HTML). */
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  location: string;
  workMode: string;
  employmentType: string;
  experienceLevel: string;
  salaryMin: string;
  salaryMax: string;
  salaryCurrency: string;
  salaryPeriod: string;
  openings: string;
  status: string;
  /** ISO timestamp (UTC). */
  expiresAt: string;
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <h2 className="font-bold text-zinc-900">{title}</h2>
      {description && (
        <p className="mt-1 text-sm leading-6 text-zinc-500">{description}</p>
      )}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Options({ items }: { items: Record<string, string> }) {
  return Object.entries(items).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}

export function JobForm({
  initial,
  categories,
}: {
  initial: JobFormValues;
  categories: { id: number; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(saveJobAction, EMPTY_STATE);
  const errors = state.errors ?? {};
  const value = (name: keyof JobFormValues) =>
    state.values?.[name] ?? String(initial[name] ?? "");

  // Stored as a UTC instant; picked and shown as Tehran time (Jalali calendar).
  const [editedExpiry, setEditedExpiry] = useState<string | null>(null);
  const expiresIso = editedExpiry ?? value("expiresAt");

  const input = (name: keyof JobFormValues) => ({
    id: name,
    name,
    defaultValue: value(name),
    "aria-invalid": errors[name] ? true : undefined,
    className: "input",
  });

  // After a failed save the fields are re-created from the submitted values;
  // a changing key makes selects and editors pick up their new content.
  const fieldsKey = JSON.stringify(state.values ?? null);

  return (
    <form
      action={formAction}
      className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"
    >
      {initial.id !== undefined && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="expiresAt" value={expiresIso} />

      <div key={fieldsKey} className="space-y-6">
        {state.message && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {state.message}
          </div>
        )}

        <Section title="اطلاعات اصلی">
          <Field label="عنوان شغلی" htmlFor="title" error={errors.title} required>
            <input
              {...input("title")}
              required
              maxLength={140}
              placeholder="مثلاً برنامه‌نویس ارشد بک‌اند"
              className="input text-base font-semibold"
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="دسته‌بندی" htmlFor="categoryId" error={errors.categoryId}>
              <select {...input("categoryId")}>
                <option value="">بدون دسته‌بندی</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="محل کار" htmlFor="location" error={errors.location}>
              <input {...input("location")} maxLength={120} placeholder="مثلاً تهران" />
            </Field>
          </div>
          <Field
            label="خلاصه کوتاه"
            htmlFor="summary"
            error={errors.summary}
            hint="یک یا دو جمله که روی کارت آگهی نمایش داده می‌شود (حداکثر ۲۴۰ حرف)."
          >
            <textarea {...input("summary")} rows={2} maxLength={240} className="input min-h-0" />
          </Field>
        </Section>

        <Section
          title="شرح موقعیت شغلی"
          description="با نوار ابزار ویرایشگر می‌توانید متن را پررنگ کنید، عنوان و فهرست بسازید و پیوند اضافه کنید."
        >
          <Field label="توضیحات" htmlFor="description" error={errors.description} required>
            <RichEditor
              name="description"
              label="توضیحات"
              initialHtml={value("description")}
              invalid={Boolean(errors.description)}
              placeholder="این موقعیت شغلی را معرفی کنید…"
              minHeight="12rem"
            />
          </Field>
          <Field label="شرح وظایف" htmlFor="responsibilities">
            <RichEditor
              name="responsibilities"
              label="شرح وظایف"
              initialHtml={value("responsibilities")}
              placeholder="وظایف و مسئولیت‌های این نقش…"
            />
          </Field>
          <Field label="شرایط احراز" htmlFor="requirements">
            <RichEditor
              name="requirements"
              label="شرایط احراز"
              initialHtml={value("requirements")}
              placeholder="مهارت‌ها و تجربه‌های مورد نیاز…"
            />
          </Field>
          <Field label="مزایا و تسهیلات" htmlFor="benefits">
            <RichEditor
              name="benefits"
              label="مزایا و تسهیلات"
              initialHtml={value("benefits")}
              placeholder="مزایایی که به همکاران ارائه می‌دهید…"
            />
          </Field>
        </Section>

        <Section title="جزئیات همکاری">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="نوع همکاری" htmlFor="employmentType" error={errors.employmentType} required>
              <select {...input("employmentType")}>
                <Options items={EMPLOYMENT_TYPES} />
              </select>
            </Field>
            <Field label="شیوه کار" htmlFor="workMode" error={errors.workMode} required>
              <select {...input("workMode")}>
                <Options items={WORK_MODES} />
              </select>
            </Field>
            <Field label="سطح تجربه" htmlFor="experienceLevel" error={errors.experienceLevel} required>
              <select {...input("experienceLevel")}>
                <Options items={EXPERIENCE_LEVELS} />
              </select>
            </Field>
            <Field label="تعداد نیروی مورد نیاز" htmlFor="openings" error={errors.openings} required>
              <input {...input("openings")} type="number" dir="ltr" min={1} max={999} required />
            </Field>
          </div>
        </Section>

        <Section
          title="حقوق و دستمزد"
          description="اختیاری است. اگر هر دو مبلغ خالی بماند، حقوق در آگهی نمایش داده نمی‌شود."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="حداقل" htmlFor="salaryMin" error={errors.salaryMin}>
              <input {...input("salaryMin")} type="number" dir="ltr" min={0} inputMode="numeric" placeholder="60000000" />
            </Field>
            <Field label="حداکثر" htmlFor="salaryMax" error={errors.salaryMax}>
              <input {...input("salaryMax")} type="number" dir="ltr" min={0} inputMode="numeric" placeholder="90000000" />
            </Field>
            <Field label="واحد پول" htmlFor="salaryCurrency" error={errors.salaryCurrency}>
              <select {...input("salaryCurrency")}>
                <Options items={CURRENCIES} />
              </select>
            </Field>
            <Field label="دوره پرداخت" htmlFor="salaryPeriod" error={errors.salaryPeriod}>
              <select {...input("salaryPeriod")}>
                <Options items={SALARY_PERIODS} />
              </select>
            </Field>
          </div>
        </Section>
      </div>

      <aside className="card space-y-5 p-6 xl:sticky xl:top-8">
        <h2 className="font-bold text-zinc-900">انتشار</h2>
        <Field
          key={fieldsKey}
          label="وضعیت"
          htmlFor="status"
          error={errors.status}
          hint="فقط آگهی‌های «منتشرشده» در سایت نمایش داده می‌شوند."
        >
          <select {...input("status")}>
            <Options items={JOB_STATUSES} />
          </select>
        </Field>
        <Field
          label="زمان انقضا"
          htmlFor="expiresAtPicker"
          error={errors.expiresAt}
          hint="به وقت تهران. پس از این زمان، آگهی از سایت برداشته و پذیرش درخواست خودکار بسته می‌شود."
          required
        >
          <JalaliDateTimePicker
            id="expiresAtPicker"
            value={expiresIso}
            onChange={setEditedExpiry}
            invalid={Boolean(errors.expiresAt)}
          />
        </Field>
        <div className="flex flex-col gap-2 border-t border-zinc-100 pt-5">
          <button type="submit" disabled={pending} className="btn btn-brand w-full">
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {initial.id === undefined ? "ایجاد موقعیت شغلی" : "ذخیره تغییرات"}
          </button>
          <Link href="/admin/jobs" className="btn btn-ghost w-full">
            انصراف
          </Link>
        </div>
      </aside>
    </form>
  );
}

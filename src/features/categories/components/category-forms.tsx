"use client";

import { useActionState } from "react";
import { Check, LoaderCircle, Plus, Trash2 } from "lucide-react";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/features/categories/actions";
import { SubmitButton } from "@/components/ui/submit-button";
import { Field } from "@/components/ui";
import { EMPTY_STATE } from "@/lib/form";
import { fa } from "@/lib/utils";

export function NewCategoryForm() {
  const [state, formAction, pending] = useActionState(saveCategoryAction, EMPTY_STATE);
  const values = state.ok ? {} : (state.values ?? {});

  return (
    <form action={formAction} className="space-y-5">
      <Field label="نام دسته‌بندی" htmlFor="new-name" error={state.errors?.name} required>
        <input
          id="new-name"
          name="name"
          required
          maxLength={60}
          defaultValue={values.name ?? ""}
          aria-invalid={state.errors?.name ? true : undefined}
          placeholder="مثلاً پشتیبانی مشتریان"
          className="input"
        />
      </Field>
      <Field label="توضیحات" htmlFor="new-description" hint="اختیاری؛ فقط برای استفاده داخلی.">
        <input
          id="new-description"
          name="description"
          maxLength={200}
          defaultValue={values.description ?? ""}
          className="input"
        />
      </Field>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-brand">
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          افزودن
        </button>
        {state.ok && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
            <Check className="size-4" />
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}

export function CategoryRow({
  category,
}: {
  category: {
    id: number;
    name: string;
    description: string;
    job_count: number;
    open_count: number;
  };
}) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, EMPTY_STATE);
  const name = state.values?.name ?? category.name;
  const description = state.values?.description ?? category.description;

  return (
    <li className="flex flex-wrap items-start gap-3 p-4 sm:flex-nowrap">
      <form action={formAction} className="flex min-w-0 flex-1 flex-wrap items-start gap-3 sm:flex-nowrap">
        <input type="hidden" name="id" value={category.id} />
        <div className="w-full sm:w-52">
          <input
            name="name"
            required
            maxLength={60}
            defaultValue={name}
            aria-label="نام دسته‌بندی"
            aria-invalid={state.errors?.name ? true : undefined}
            className="input font-semibold"
          />
          {state.errors?.name && <p className="field-error">{state.errors.name}</p>}
        </div>
        <div className="min-w-0 flex-1">
          <input
            name="description"
            maxLength={200}
            defaultValue={description}
            aria-label="توضیحات"
            placeholder="توضیحات"
            className="input"
          />
          <p className="hint">
            {fa(category.job_count)} موقعیت شغلی · {fa(category.open_count)} فعال
          </p>
        </div>
        <button type="submit" disabled={pending} className="btn btn-outline">
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : state.ok ? (
            <Check className="size-4 text-orange-600" />
          ) : null}
          {state.ok ? "ذخیره شد" : "ذخیره"}
        </button>
      </form>
      <form action={deleteCategoryAction}>
        <input type="hidden" name="id" value={category.id} />
        <SubmitButton
          title="حذف دسته‌بندی"
          className="btn btn-ghost px-2.5 hover:bg-red-50 hover:text-red-600"
          confirm={
            category.job_count > 0
              ? `دسته‌بندی «${category.name}» حذف شود؟ ${fa(category.job_count)} موقعیت شغلی آن بدون دسته‌بندی خواهد شد.`
              : `دسته‌بندی «${category.name}» حذف شود؟`
          }
        >
          <Trash2 className="size-4" />
        </SubmitButton>
      </form>
    </li>
  );
}

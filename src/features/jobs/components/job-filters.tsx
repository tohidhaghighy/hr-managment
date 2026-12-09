"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  WORK_MODES,
} from "@/features/jobs/constants";

type Values = {
  q: string;
  category: string;
  type: string;
  mode: string;
  level: string;
};

export function JobFilters({
  categories,
  values,
}: {
  categories: { slug: string; name: string }[];
  values: Values;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function apply(form: HTMLFormElement) {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form).entries()) {
      if (typeof value === "string" && value.trim()) params.set(key, value.trim());
    }
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `/?${query}` : "/", { scroll: false });
    });
  }

  const autoSubmit = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (event.currentTarget.form) apply(event.currentTarget.form);
  };

  return (
    <form
      action="/"
      method="get"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        apply(event.currentTarget);
      }}
      className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))_auto]"
    >
      <div className="relative sm:col-span-2 lg:col-span-1">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          name="q"
          defaultValue={values.q}
          placeholder="جست‌وجوی عنوان شغلی یا شهر"
          aria-label="جست‌وجوی موقعیت‌های شغلی"
          className="input ps-10"
        />
      </div>

      <select
        name="category"
        defaultValue={values.category}
        onChange={autoSubmit}
        aria-label="دسته‌بندی"
        className="input"
      >
        <option value="">همه دسته‌ها</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        name="type"
        defaultValue={values.type}
        onChange={autoSubmit}
        aria-label="نوع همکاری"
        className="input"
      >
        <option value="">نوع همکاری</option>
        {Object.entries(EMPLOYMENT_TYPES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <select
        name="mode"
        defaultValue={values.mode}
        onChange={autoSubmit}
        aria-label="شیوه کار"
        className="input"
      >
        <option value="">شیوه کار</option>
        {Object.entries(WORK_MODES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <select
        name="level"
        defaultValue={values.level}
        onChange={autoSubmit}
        aria-label="سطح تجربه"
        className="input"
      >
        <option value="">سطح تجربه</option>
        {Object.entries(EXPERIENCE_LEVELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <button type="submit" className="btn btn-brand sm:col-span-2 lg:col-span-1">
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <Search className="size-4" />
        )}
        جست‌وجو
      </button>
    </form>
  );
}

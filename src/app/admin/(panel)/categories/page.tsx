import { Suspense } from "react";
import type { Metadata } from "next";
import { Tags } from "lucide-react";
import {
  CategoryRow,
  NewCategoryForm,
} from "@/features/categories/components/category-forms";
import { PageHeader, TableSkeleton } from "@/components/admin/page-parts";
import { EmptyState } from "@/components/ui";
import { requireAdmin } from "@/features/auth/session";
import { listCategoriesWithCounts } from "@/features/categories/queries";
import { requestTime } from "@/lib/request-time";

export const metadata: Metadata = { title: "دسته‌بندی‌ها" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="دسته‌بندی‌ها"
        description="موقعیت‌های شغلی را بر اساس تیم یا واحد سازمانی گروه‌بندی کنید؛ متقاضیان می‌توانند بر همین اساس فیلتر کنند."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <section className="card p-6">
          <h2 className="mb-5 font-bold text-zinc-900">افزودن دسته‌بندی</h2>
          <NewCategoryForm />
        </section>
        <Suspense fallback={<TableSkeleton rows={4} />}>
          <CategoryList />
        </Suspense>
      </div>
    </>
  );
}

async function CategoryList() {
  await requireAdmin();
  const categories = listCategoriesWithCounts(
    new Date(await requestTime()).toISOString(),
  );

  if (categories.length === 0) {
    return (
      <EmptyState icon={<Tags className="size-5" />} title="هنوز دسته‌بندی‌ای وجود ندارد">
        اولین دسته‌بندی را با فرم کناری اضافه کنید.
      </EmptyState>
    );
  }

  return (
    <ul className="card divide-y divide-zinc-100">
      {categories.map((category) => (
        <CategoryRow key={category.id} category={category} />
      ))}
    </ul>
  );
}

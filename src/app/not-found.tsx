import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-5 py-24">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
          <Compass className="size-7" />
        </span>
        <p className="mt-6 text-sm font-bold text-zinc-400">۴۰۴</p>
        <h1 className="mt-2 text-3xl font-extrabold text-zinc-900">
          صفحه مورد نظر پیدا نشد
        </h1>
        <p className="mt-3 leading-8 text-zinc-600">
          ممکن است این موقعیت شغلی حذف شده باشد یا نشانی را اشتباه وارد کرده باشید.
        </p>
        <Link href="/" className="btn btn-brand mt-8">
          مشاهده موقعیت‌های شغلی
        </Link>
      </div>
    </main>
  );
}

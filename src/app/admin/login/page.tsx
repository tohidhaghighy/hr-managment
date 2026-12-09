import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/features/auth/components/login-form";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/ui";
import { getAdmin } from "@/features/auth/session";

export const metadata: Metadata = {
  title: "ورود منابع انسانی",
  robots: { index: false, follow: false },
};

/** Sends an already signed-in admin straight to the dashboard. */
async function RedirectIfSignedIn() {
  if (await getAdmin()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <main className="grid min-h-screen flex-1 lg:grid-cols-2">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>

      <section className="relative isolate hidden overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -end-24 -top-24 -z-10 size-96 rounded-full bg-white/15 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -start-20 bottom-0 -z-10 size-80 rounded-full bg-amber-300/25 blur-3xl"
        />
        <Logo inverted />
        <div className="max-w-md">
          <ShieldCheck className="size-10" />
          <h2 className="mt-6 text-3xl leading-[1.5] font-extrabold">
            پنل مدیریت جذب و استخدام
          </h2>
          <p className="mt-4 leading-8 text-orange-50">
            موقعیت‌های شغلی را منتشر کنید، آن‌ها را دسته‌بندی کنید و متقاضیان را در
            مراحل استخدام پیش ببرید؛ همه در یک‌جا.
          </p>
        </div>
        <p className="text-sm text-orange-100">فقط برای کارکنان مجاز منابع انسانی</p>
      </section>

      <section className="relative flex flex-col justify-center bg-surface px-6 py-12 sm:px-12">
        <ThemeToggle className="absolute end-6 top-6" />
        <div className="mx-auto w-full max-w-sm">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-8 text-2xl font-extrabold text-zinc-900 lg:mt-0">
            ورود به پنل منابع انسانی
          </h1>
          <p className="mt-2 mb-8 text-sm leading-6 text-zinc-500">
            برای مدیریت موقعیت‌های شغلی و درخواست‌ها وارد حساب خود شوید.
          </p>
          <LoginForm />
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-brand-700"
          >
            <ArrowRight className="size-4" />
            بازگشت به سایت
          </Link>
        </div>
      </section>
    </main>
  );
}

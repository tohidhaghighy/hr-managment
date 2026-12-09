import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/ui";
import { SITE } from "@/config/site";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <Link href="/" aria-label={`${SITE.name} - ${SITE.tagline}`}>
            <Logo />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/#positions"
              className="rounded-lg px-3 py-2 font-medium whitespace-nowrap text-zinc-600 transition hover:bg-brand-50 hover:text-brand-700"
            >
              موقعیت‌های شغلی
            </Link>
            <Link
              href="/#process"
              className="hidden rounded-lg px-3 py-2 font-medium text-zinc-600 transition hover:bg-brand-50 hover:text-brand-700 sm:block"
            >
              فرایند استخدام
            </Link>
            <ThemeToggle className="ms-2" />
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-200 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-zinc-500 sm:flex-row">
          <Logo />
          <p>ما به فرصت برابر برای همه متقاضیان باور داریم.</p>
          <Link
            href="/admin"
            className="rounded-lg px-2 py-1 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            ورود منابع انسانی
          </Link>
        </div>
      </footer>
    </>
  );
}

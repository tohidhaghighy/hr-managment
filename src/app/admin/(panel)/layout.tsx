import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/features/auth/actions";
import { AdminNav, NavLinks } from "@/components/admin/admin-nav";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/ui";
import { requireAdmin } from "@/features/auth/session";

export const metadata: Metadata = {
  title: { default: "پنل مدیریت", template: "%s | پنل منابع انسانی" },
  robots: { index: false, follow: false },
};

async function AdminUser() {
  const admin = await requireAdmin();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 uppercase">
        {admin.username.slice(0, 2)}
      </span>
      <span className="min-w-0">
        <span dir="ltr" className="block truncate text-end text-sm font-semibold text-zinc-900">
          {admin.username}
        </span>
        <span className="block text-xs text-zinc-500">مدیر منابع انسانی</span>
      </span>
    </div>
  );
}

function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        title="خروج از حساب"
        aria-label="خروج از حساب"
        className="grid size-9 cursor-pointer place-items-center rounded-xl text-zinc-500 transition hover:bg-red-50 hover:text-red-600"
      >
        <LogOut className="size-4.5 -scale-x-100" />
      </button>
    </form>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col lg:flex-row">
      {/* Desktop sidebar (on the right in RTL) */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e border-zinc-200 bg-surface lg:flex">
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/admin">
            <Logo />
          </Link>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          <p className="px-3 pb-2 text-xs font-semibold text-zinc-400">جذب و استخدام</p>
          <Suspense fallback={<NavLinks pathname={null} variant="sidebar" />}>
            <AdminNav variant="sidebar" />
          </Suspense>
        </nav>
        <div className="space-y-3 border-t border-zinc-200 p-4">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
            >
              <ExternalLink className="size-4" />
              مشاهده سایت
            </Link>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between gap-2 px-1">
            <Suspense fallback={<div className="h-9" />}>
              <AdminUser />
            </Suspense>
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-surface lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/admin">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
          <Suspense fallback={<NavLinks pathname={null} variant="bar" />}>
            <AdminNav variant="bar" />
          </Suspense>
        </nav>
      </header>

      <main className="min-w-0 flex-1 lg:ps-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}

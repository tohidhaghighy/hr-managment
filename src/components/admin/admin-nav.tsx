"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, LayoutDashboard, Tags, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/jobs", label: "موقعیت‌های شغلی", icon: BriefcaseBusiness },
  { href: "/admin/applications", label: "درخواست‌ها", icon: Users },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: Tags },
];

/** Pure list; `pathname` is null while the real one is not known yet. */
export function NavLinks({
  pathname,
  variant,
}: {
  pathname: string | null;
  variant: "sidebar" | "bar";
}) {
  return (
    <>
      {ITEMS.map(({ href, label, icon: Icon, exact }) => {
        const active =
          pathname !== null &&
          (exact ? pathname === href : pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl text-sm font-medium transition",
              variant === "sidebar" ? "px-3 py-2.5" : "shrink-0 px-3 py-2",
              active
                ? "bg-brand-50 text-brand-700"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
            )}
          >
            <Icon className={cn("size-4.5", active ? "text-orange-500" : "text-zinc-400")} />
            {label}
          </Link>
        );
      })}
    </>
  );
}

export function AdminNav({ variant }: { variant: "sidebar" | "bar" }) {
  return <NavLinks pathname={usePathname()} variant={variant} />;
}

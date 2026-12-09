import { getAdmin } from "@/features/auth/session";
import { APPLICATION_STATUSES } from "@/features/applications/constants";
import { TIME_ZONE } from "@/config/site";
import { isKeyOf, applicationRef } from "@/lib/utils";
import { listApplications } from "@/features/applications/queries";

/** Quotes a cell and neutralises spreadsheet formula injection. */
function cell(value: string | number | null) {
  let text = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await getAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }

  const header = [
    "کد پیگیری",
    "تاریخ درخواست",
    "موقعیت شغلی",
    "نام و نام خانوادگی",
    "ایمیل",
    "شماره تماس",
    "شهر",
    "عنوان شغلی فعلی",
    "سابقه کار (سال)",
    "حقوق درخواستی",
    "زمان آمادگی برای شروع",
    "لینکدین",
    "نمونه‌کار",
    "نحوه آشنایی",
    "وضعیت",
    "امتیاز",
    "یادداشت",
  ];

  const dateFmt = new Intl.DateTimeFormat("fa-IR", {
    timeZone: TIME_ZONE,
    dateStyle: "short",
    timeStyle: "short",
  });

  const rows = listApplications({}).map((a) => [
    applicationRef(a.id),
    dateFmt.format(new Date(a.created_at)),
    a.job_title,
    a.full_name,
    a.email,
    a.phone,
    a.location,
    a.current_title,
    a.years_experience,
    a.expected_salary,
    a.available_from,
    a.linkedin_url,
    a.portfolio_url,
    a.source,
    isKeyOf(APPLICATION_STATUSES, a.status) ? APPLICATION_STATUSES[a.status] : a.status,
    a.rating,
    a.notes,
  ]);

  const csv = [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  // The BOM makes Excel read the file as UTF-8 (needed for Persian text).
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applications-${stamp}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

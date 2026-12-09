export const APPLICATION_STATUSES = {
  new: "جدید",
  reviewing: "در حال بررسی",
  interview: "مصاحبه",
  offer: "پیشنهاد همکاری",
  hired: "استخدام‌شده",
  rejected: "ردشده",
} as const;

export const REFERRAL_SOURCES = [
  "وب‌سایت شرکت",
  "لینکدین",
  "سایت‌های کاریابی",
  "معرفی همکاران",
  "دانشگاه / دوره آموزشی",
  "سایر",
] as const;

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;

export const RESUME_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;

export type ApplicationStatus = keyof typeof APPLICATION_STATUSES;

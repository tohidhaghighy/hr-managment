import { TIME_ZONE } from "@/config/site";

export function isKeyOf<T extends object>(obj: T, key: unknown): key is keyof T {
  return typeof key === "string" && Object.hasOwn(obj, key);
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Persian digits with thousands separators, e.g. 12500 → ۱۲٬۵۰۰ */
export function fa(value: number) {
  return value.toLocaleString("fa-IR");
}

/** ASCII-only slug; returns "" for titles written entirely in Persian. */
export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

// fa-IR uses the Solar Hijri (Jalali) calendar and Persian digits.
const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("fa-IR", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateTimeFmt.format(d);
}

const DAY = 24 * 60 * 60 * 1000;

/** Human label for a deadline, e.g. «۵ روز تا پایان مهلت». */
export function deadlineLabel(iso: string, now: number) {
  const diff = new Date(iso).getTime() - now;
  if (diff <= 0) return "مهلت تمام شده";
  const days = Math.floor(diff / DAY);
  if (days === 0) return "آخرین روز مهلت";
  if (days === 1) return "فقط تا فردا";
  if (days < 31) return `${fa(days)} روز تا پایان مهلت`;
  return `مهلت تا ${formatDate(iso)}`;
}

export function daysUntil(iso: string, now: number) {
  return Math.floor((new Date(iso).getTime() - now) / DAY);
}

export function timeAgo(iso: string, now: number) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "همین حالا";
  if (mins < 60) return `${fa(mins)} دقیقه پیش`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${fa(hours)} ساعت پیش`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "دیروز";
  if (days < 30) return `${fa(days)} روز پیش`;
  return formatDate(iso);
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${fa(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${fa(Math.round(bytes / 1024))} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} مگابایت`;
}

/** First letters of the first two words, kept unjoined with a ZWNJ. */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0]?.toUpperCase() ?? "")
    .join("‌");
}

export function applicationRef(id: number) {
  return `APP-${String(id).padStart(5, "0")}`;
}

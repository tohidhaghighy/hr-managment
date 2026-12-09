import { TIME_ZONE } from "@/config/site";

/**
 * Solar Hijri (Jalali) calendar helpers built on the platform's own calendar
 * data (Intl), so no conversion tables are bundled. All wall-clock values are
 * in the project's time zone (TIME_ZONE), never the browser's or server's.
 */

const DAY = 86_400_000;
const HALF_DAY = DAY / 2;

export const JALALI_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

/** Saturday-first, as on Iranian calendars. */
export const JALALI_WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WEEKDAY_NAMES = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

export type JalaliDateTime = {
  jy: number;
  jm: number;
  jd: number;
  hour: number;
  minute: number;
};

const jalaliParts = (timeZone: string) =>
  new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  });

const utcJalali = jalaliParts("UTC");
const zonedJalali = jalaliParts(TIME_ZONE);

const zonedGregorian = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  hourCycle: "h23",
});

function numericParts(format: Intl.DateTimeFormat, date: Date) {
  const out: Record<string, number> = {};
  for (const part of format.formatToParts(date)) {
    if (part.type !== "literal" && part.type !== "era") out[part.type] = Number(part.value);
  }
  return out;
}

function readJalali(format: Intl.DateTimeFormat, date: Date): JalaliDateTime {
  const p = numericParts(format, date);
  return { jy: p.year, jm: p.month, jd: p.day, hour: p.hour % 24, minute: p.minute };
}

/** 123 → «۱۲۳» (no thousands separator), optionally zero-padded. */
export function faDigits(value: number, pad = 0) {
  return String(value)
    .padStart(pad, "0")
    .replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

/** Jalali date → timestamp of 00:00 UTC on the same calendar day. */
export function jalaliToUtcDay(jy: number, jm: number, jd: number) {
  const dayOfYear = (jm <= 7 ? (jm - 1) * 31 : 186 + (jm - 7) * 30) + jd - 1;
  // Nowruz falls on 20/21 March: start close, then walk to the exact day.
  let t = Date.UTC(jy + 621, 2, 21 + dayOfYear) + HALF_DAY;
  for (let i = 0; i < 10; i++) {
    const j = readJalali(utcJalali, new Date(t));
    const diff = (j.jy - jy) * 10_000 + (j.jm - jm) * 100 + (j.jd - jd);
    if (diff === 0) break;
    t += diff < 0 ? DAY : -DAY;
  }
  return t - HALF_DAY;
}

export function jalaliMonthLength(jy: number, jm: number) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  // Esfand has 30 days in leap years: see whether the day after the 29th is still Esfand.
  const next = new Date(jalaliToUtcDay(jy, 12, 29) + DAY + HALF_DAY);
  return readJalali(utcJalali, next).jm === 12 ? 30 : 29;
}

/** Column (0 = شنبه) of a Jalali date in a Saturday-first week. */
export function jalaliWeekday(jy: number, jm: number, jd: number) {
  return (new Date(jalaliToUtcDay(jy, jm, jd)).getUTCDay() + 1) % 7;
}

/** An instant → Jalali date and time in the project's time zone. */
export function toZonedJalali(date: Date) {
  return readJalali(zonedJalali, date);
}

/** Milliseconds the project time zone is ahead of UTC at the given instant. */
function zoneOffset(date: Date) {
  const p = numericParts(zonedGregorian, date);
  const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return wall - Math.floor(date.getTime() / 1000) * 1000;
}

/** Jalali wall-clock time in the project's time zone → the instant it denotes. */
export function zonedJalaliToDate({ jy, jm, jd, hour, minute }: JalaliDateTime) {
  const wall = jalaliToUtcDay(jy, jm, jd) + hour * 3_600_000 + minute * 60_000;
  let result = new Date(wall - zoneOffset(new Date(wall)));
  const offset = zoneOffset(result);
  if (wall - offset !== result.getTime()) result = new Date(wall - offset);
  return result;
}

/** «جمعه ۱۸ دی ۱۴۰۵ — ساعت ۱۲:۱۸» */
export function formatJalaliLong(date: Date) {
  const j = toZonedJalali(date);
  const weekday = WEEKDAY_NAMES[jalaliWeekday(j.jy, j.jm, j.jd)];
  return `${weekday} ${faDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${faDigits(j.jy)} — ساعت ${faDigits(j.hour, 2)}:${faDigits(j.minute, 2)}`;
}

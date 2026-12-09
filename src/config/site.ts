/** Brand, locale and SEO defaults. Change these to rebrand the site. */
export const SITE = {
  /** «هم‌مسیر»: people walking the same path — an invitation to join the team. */
  name: "هم‌مسیر",
  /** Latin form, used where Persian text cannot be rendered (e.g. share images). */
  latinName: "Hammasir",
  tagline: "فرصت‌های شغلی",
  description:
    "با هم‌مسیر، مسیر شغلی بعدی‌تان را پیدا کنید: فرصت‌های شغلی فعال را ببینید، با تیم‌های ما آشنا شوید و در چند دقیقه درخواست همکاری بفرستید.",
  keywords: [
    "استخدام",
    "فرصت شغلی",
    "آگهی استخدام",
    "موقعیت شغلی",
    "ارسال رزومه",
    "کاریابی",
    "همکاری با ما",
  ],
  locale: "fa_IR",
  language: "fa",
  /** ISO 3166-1 country of the hiring organisation (used in job structured data). */
  country: "IR",
};

/** Every date and time in the app is shown and entered in this time zone. */
export const TIME_ZONE = "Asia/Tehran";

/**
 * Public origin of the site, used for canonical URLs, the sitemap, robots.txt
 * and structured data. Set NEXT_PUBLIC_SITE_URL in production.
 */
const configuredUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();

export const SITE_URL = (
  !configuredUrl
    ? "http://localhost:3000"
    : /^https?:\/\//i.test(configuredUrl)
      ? configuredUrl
      : // A bare domain ("careers.example.com") is accepted and treated as https.
        `https://${configuredUrl}`
).replace(/\/+$/, "");

export const absoluteUrl = (pathname = "/") => new URL(pathname, SITE_URL).toString();

export const EMPLOYMENT_TYPES = {
  full_time: "تمام‌وقت",
  part_time: "پاره‌وقت",
  contract: "پروژه‌ای / قراردادی",
  internship: "کارآموزی",
  temporary: "موقت",
} as const;

export const WORK_MODES = {
  onsite: "حضوری",
  hybrid: "ترکیبی",
  remote: "دورکاری",
} as const;

export const EXPERIENCE_LEVELS = {
  entry: "تازه‌کار",
  mid: "کارشناس",
  senior: "کارشناس ارشد",
  lead: "سرپرست",
  executive: "مدیر",
} as const;

export const JOB_STATUSES = {
  draft: "پیش‌نویس",
  published: "منتشرشده",
  closed: "بسته‌شده",
} as const;

export const SALARY_PERIODS = {
  month: "ماهانه",
  year: "سالانه",
  hour: "ساعتی",
} as const;

export const CURRENCIES = {
  IRT: "تومان",
  IRR: "ریال",
  USD: "دلار",
  EUR: "یورو",
  AED: "درهم",
} as const;

export type EmploymentType = keyof typeof EMPLOYMENT_TYPES;

export type WorkMode = keyof typeof WORK_MODES;

export type ExperienceLevel = keyof typeof EXPERIENCE_LEVELS;

export type JobStatus = keyof typeof JOB_STATUSES;

export type SalaryPeriod = keyof typeof SALARY_PERIODS;

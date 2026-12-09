import "server-only";
import type { DatabaseSync } from "node:sqlite";

const DAY = 24 * 60 * 60 * 1000;

const CATEGORIES = [
  ["فنی و مهندسی", "engineering", "توسعه نرم‌افزار، زیرساخت، داده و تضمین کیفیت"],
  ["محصول و طراحی", "product-design", "مدیریت محصول، تجربه کاربری و رابط کاربری"],
  ["بازاریابی", "marketing", "برند، رشد، محتوا و روابط عمومی"],
  ["فروش", "sales", "فروش سازمانی، توسعه بازار و موفقیت مشتری"],
  ["منابع انسانی", "people-culture", "جذب و استخدام، عملیات منابع انسانی و آموزش"],
  ["مالی و عملیات", "finance-operations", "مالی، حقوقی و پشتیبانی اداری"],
] as const;

type SeedJob = {
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  location: string;
  work_mode: string;
  employment_type: string;
  experience_level: string;
  /** Monthly range in toman. */
  salary: [number, number] | null;
  openings: number;
  status: string;
  postedDaysAgo: number;
  expiresInDays: number;
};

const BENEFITS = `- حقوق رقابتی همراه با پاداش عملکرد سالانه
- ساعت کاری شناور و امکان دورکاری
- بیمه تکمیلی برای شما و خانواده
- بودجه سالانه آموزش برای دوره، کتاب و همایش
- تجهیزات کاری به‌روز به انتخاب خودتان`;

const M = 1_000_000;

const JOBS: SeedJob[] = [
  {
    title: "برنامه‌نویس ارشد فرانت‌اند",
    slug: "senior-frontend-engineer",
    category: "engineering",
    summary:
      "مسئولیت تجربه وب محصول اصلی ما را بر عهده بگیرید و استاندارد کارایی، دسترس‌پذیری و کیفیت را بالا ببرید.",
    description: `به دنبال یک برنامه‌نویس ارشد فرانت‌اند هستیم تا توسعه اپلیکیشن‌های وب ما را رهبری کند. شما در کنار طراحان محصول و برنامه‌نویسان بک‌اند، قابلیت‌هایی می‌سازید که هر روز هزاران نفر از آن استفاده می‌کنند.

برای شما جزئیات مهم است: صفحه‌های سریع، کامپوننت‌های دسترس‌پذیر و کدی که نفر بعدی از خواندنش لذت ببرد.`,
    responsibilities: `- طراحی و پیاده‌سازی قابلیت‌های جدید محصول با React و TypeScript
- نگهداری و توسعه کتابخانه کامپوننت‌های مشترک
- اندازه‌گیری و بهبود شاخص‌های Core Web Vitals
- بازبینی کد و منتورینگ اعضای تیم
- همکاری نزدیک با تیم طراحی روی جزئیات تعامل و پروتوتایپ‌ها`,
    requirements: `- حداقل ۵ سال تجربه حرفه‌ای در توسعه اپلیکیشن‌های وب
- تسلط کامل بر React، TypeScript و CSS مدرن
- تجربه کار با فریم‌ورک‌های رندر سمت سرور مانند Next.js
- درک عمیق از کارایی وب و دسترس‌پذیری
- مهارت ارتباطی خوب، نوشتاری و گفتاری`,
    benefits: BENEFITS,
    location: "تهران",
    work_mode: "hybrid",
    employment_type: "full_time",
    experience_level: "senior",
    salary: [80 * M, 120 * M],
    openings: 2,
    status: "published",
    postedDaysAgo: 3,
    expiresInDays: 27,
  },
  {
    title: "برنامه‌نویس بک‌اند (Node.js)",
    slug: "backend-engineer-nodejs",
    category: "engineering",
    summary: "سرویس‌ها و APIهای پایداری بسازید که زیرساخت پلتفرم ما را در مقیاس بالا تأمین می‌کنند.",
    description: `به تیم پلتفرم بپیوندید و در طراحی، ساخت و نگهداری سرویس‌های پشت محصول ما نقش داشته باشید. مالکیت سرویس‌ها از بازبینی طراحی تا پایش در محیط عملیاتی با شما خواهد بود.`,
    responsibilities: `- طراحی و پیاده‌سازی سرویس‌های REST و رویدادمحور
- مدل‌سازی داده و نوشتن کوئری‌های بهینه SQL
- بهبود مشاهده‌پذیری، پایداری و فرایند استقرار
- حضور در چرخه آن‌کال در کنار سایر اعضای تیم`,
    requirements: `- حداقل ۳ سال تجربه بک‌اند با Node.js یا فناوری مشابه
- تسلط بر SQL (ترجیحاً PostgreSQL)
- تجربه کار با صف پیام و لایه‌های کش
- آشنایی با Docker و CI/CD`,
    benefits: BENEFITS,
    location: "دورکاری",
    work_mode: "remote",
    employment_type: "full_time",
    experience_level: "mid",
    salary: [55 * M, 85 * M],
    openings: 1,
    status: "published",
    postedDaysAgo: 8,
    expiresInDays: 12,
  },
  {
    title: "طراح محصول (UI/UX)",
    slug: "product-designer",
    category: "product-design",
    summary: "از مرحله کشف نیاز تا رابط کاربری نهایی، تجربه‌هایی ساده و زیبا خلق کنید.",
    description: `به‌عنوان طراح محصول، مسئولیت طراحی بخش‌های کلیدی محصول را بر عهده دارید. با کاربران گفت‌وگو می‌کنید، ایده‌ها را می‌آزمایید و در کنار تیم فنی طرح‌های نهایی را تحویل می‌دهید.`,
    responsibilities: `- رهبری طراحی یک یا چند بخش از محصول
- برگزاری مصاحبه با کاربران و تست کاربردپذیری
- تهیه فلو، وایرفریم، پروتوتایپ و رابط کاربری نهایی
- مشارکت در توسعه و نگهداری دیزاین سیستم`,
    requirements: `- حداقل ۳ سال تجربه طراحی محصول
- نمونه‌کاری که هم تفکر UX و هم مهارت بصری را نشان دهد
- تسلط بر Figma و ابزارهای پروتوتایپ
- تجربه همکاری با تیم‌های فنی در فرایند چابک`,
    benefits: BENEFITS,
    location: "تهران",
    work_mode: "hybrid",
    employment_type: "full_time",
    experience_level: "mid",
    salary: null,
    openings: 1,
    status: "published",
    postedDaysAgo: 1,
    expiresInDays: 40,
  },
  {
    title: "کارشناس جذب و استخدام",
    slug: "talent-acquisition-specialist",
    category: "people-culture",
    summary: "افرادی را پیدا و جذب کنید که فصل بعدی شرکت ما را می‌سازند.",
    description: `شما چرخه کامل جذب را برای موقعیت‌های فنی و غیرفنی پیش می‌برید؛ همراه مدیران استخدام‌کننده و پشتیبان همه متقاضیان خواهید بود.`,
    responsibilities: `- مدیریت فرایند جذب از منبع‌یابی تا ارائه پیشنهاد
- همکاری با مدیران برای تعریف نقش‌ها و برنامه مصاحبه
- ایجاد تجربه‌ای محترمانه و به‌موقع برای متقاضیان
- پایش و گزارش شاخص‌های استخدام`,
    requirements: `- حداقل ۲ سال تجربه در حوزه جذب و استخدام
- مهارت‌های ارتباطی و سازمان‌دهی عالی
- تجربه کار با سامانه‌های مدیریت متقاضیان
- آشنایی با زبان انگلیسی`,
    benefits: BENEFITS,
    location: "تهران",
    work_mode: "onsite",
    employment_type: "full_time",
    experience_level: "mid",
    salary: [35 * M, 50 * M],
    openings: 1,
    status: "published",
    postedDaysAgo: 5,
    expiresInDays: 5,
  },
  {
    title: "کارآموز دیجیتال مارکتینگ",
    slug: "digital-marketing-intern",
    category: "marketing",
    summary: "دوره کارآموزی شش‌ماهه با حقوق برای یادگیری عملی بازاریابی دیجیتال.",
    description: `در کنار تیم رشد روی کمپین‌های واقعی کار می‌کنید و یاد می‌گیرید چطور کمپین‌ها را در کانال‌های جست‌وجو و شبکه‌های اجتماعی برنامه‌ریزی، اجرا و ارزیابی کنید.`,
    responsibilities: `- کمک به برنامه‌ریزی و اجرای کمپین‌های تبلیغاتی
- تهیه گزارش‌های هفتگی عملکرد
- تحقیق درباره رقبا و مخاطبان
- همکاری در تولید محتوای شبکه‌های اجتماعی`,
    requirements: `- دانشجوی سال آخر یا فارغ‌التحصیل جدید
- ذهن تحلیلی و تسلط بر اکسل
- علاقه‌مند به کانال‌های دیجیتال و ابزارهای تحلیل
- مهارت خوب در نگارش`,
    benefits: `- کارآموزی با حقوق و منتور اختصاصی از روز اول
- ساعت کاری منعطف متناسب با کلاس‌ها
- امکان واقعی تبدیل به همکاری تمام‌وقت`,
    location: "تهران",
    work_mode: "onsite",
    employment_type: "internship",
    experience_level: "entry",
    salary: null,
    openings: 3,
    status: "published",
    postedDaysAgo: 12,
    expiresInDays: 18,
  },
  {
    title: "کارشناس ارشد فروش سازمانی",
    slug: "enterprise-account-executive",
    category: "sales",
    summary: "مسئولیت کامل چرخه فروش به بزرگ‌ترین مشتریان آینده ما.",
    description: `جذب مشتریان سازمانی جدید را پیش ببرید. با مدیران ارشد رابطه می‌سازید و آن‌ها را از اولین گفت‌وگو تا امضای قرارداد همراهی می‌کنید.`,
    responsibilities: `- ایجاد و مدیریت قیف فروش
- برگزاری جلسات نیازسنجی، دمو و مذاکره تجاری
- پیش‌بینی دقیق فروش و به‌روز نگه داشتن CRM`,
    requirements: `- حداقل ۴ سال تجربه فروش B2B
- سابقه دستیابی به اهداف فروش
- مهارت بالای ارائه و مذاکره`,
    benefits: BENEFITS,
    location: "تهران",
    work_mode: "hybrid",
    employment_type: "full_time",
    experience_level: "senior",
    salary: [60 * M, 90 * M],
    openings: 1,
    status: "draft",
    postedDaysAgo: 0,
    expiresInDays: 30,
  },
];

export function seedSampleData(db: DatabaseSync) {
  const hasData = db
    .prepare(
      "SELECT (SELECT COUNT(*) FROM categories) + (SELECT COUNT(*) FROM jobs) AS n",
    )
    .get() as { n: number };
  if (Number(hasData.n) > 0) return;

  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const insertCategory = db.prepare(
    "INSERT INTO categories (name, slug, description, created_at) VALUES (?, ?, ?, ?)",
  );
  const categoryIds = new Map<string, number>();
  for (const [name, slug, description] of CATEGORIES) {
    const result = insertCategory.run(name, slug, description, nowIso);
    categoryIds.set(slug, Number(result.lastInsertRowid));
  }

  const insertJob = db.prepare(`
    INSERT INTO jobs (
      title, slug, category_id, summary, description, responsibilities,
      requirements, benefits, location, work_mode, employment_type,
      experience_level, salary_min, salary_max, salary_currency, salary_period,
      openings, status, expires_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'IRT', 'month', ?, ?, ?, ?, ?)
  `);

  for (const job of JOBS) {
    const created = new Date(now - job.postedDaysAgo * DAY).toISOString();
    const expires = new Date(now + job.expiresInDays * DAY).toISOString();
    insertJob.run(
      job.title,
      job.slug,
      categoryIds.get(job.category) ?? null,
      job.summary,
      job.description,
      job.responsibilities,
      job.requirements,
      job.benefits,
      job.location,
      job.work_mode,
      job.employment_type,
      job.experience_level,
      job.salary?.[0] ?? null,
      job.salary?.[1] ?? null,
      job.openings,
      job.status,
      expires,
      created,
      created,
    );
  }
}

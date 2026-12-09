export type Job = {
  id: number;
  title: string;
  slug: string;
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  summary: string;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  location: string;
  work_mode: string;
  employment_type: string;
  experience_level: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_period: string;
  openings: number;
  status: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
};

export type JobWithCount = Job & { application_count: number; new_count: number };

export type JobFilters = {
  q?: string;
  category?: string;
  type?: string;
  mode?: string;
  level?: string;
};

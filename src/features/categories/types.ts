export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  created_at: string;
};

export type CategoryWithCounts = Category & {
  job_count: number;
  open_count: number;
};

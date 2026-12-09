import { fa, isKeyOf } from "@/lib/utils";
import { CURRENCIES, SALARY_PERIODS } from "./constants";

/** 60000000 → «۶۰ میلیون» for rial/toman, otherwise a grouped number. */
function formatAmount(amount: number, currency: string) {
  if ((currency === "IRT" || currency === "IRR") && amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `${millions.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} میلیون`;
  }
  return fa(amount);
}

export function formatSalary(job: {
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_period: string;
}) {
  const { salary_min: min, salary_max: max, salary_currency: cur } = job;
  if (min == null && max == null) return null;

  const unit = isKeyOf(CURRENCIES, cur) ? CURRENCIES[cur] : cur;
  const period = isKeyOf(SALARY_PERIODS, job.salary_period)
    ? SALARY_PERIODS[job.salary_period]
    : "";

  let range: string;
  if (min != null && max != null && min !== max) {
    range = `${formatAmount(min, cur)} تا ${formatAmount(max, cur)} ${unit}`;
  } else if (min != null && max == null) {
    range = `از ${formatAmount(min, cur)} ${unit}`;
  } else if (min == null && max != null) {
    range = `تا ${formatAmount(max, cur)} ${unit}`;
  } else {
    range = `${formatAmount((min ?? max) as number, cur)} ${unit}`;
  }
  return period ? `${range} (${period})` : range;
}

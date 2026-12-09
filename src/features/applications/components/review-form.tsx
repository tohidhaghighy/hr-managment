"use client";

import { useActionState, useState } from "react";
import { Check, CircleAlert, LoaderCircle, Star } from "lucide-react";
import { updateApplicationAction } from "@/features/applications/actions";
import { APPLICATION_STATUSES } from "@/features/applications/constants";
import { EMPTY_STATE } from "@/lib/form";
import { cn, fa } from "@/lib/utils";

export function ReviewForm({
  id,
  status,
  rating: initialRating,
  notes,
}: {
  id: number;
  status: string;
  rating: number | null;
  notes: string;
}) {
  const [state, formAction, pending] = useActionState(
    updateApplicationAction,
    EMPTY_STATE,
  );
  const [rating, setRating] = useState<number | null>(initialRating);
  const [hover, setHover] = useState<number | null>(null);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="rating" value={rating ?? ""} />

      <div>
        <label htmlFor="status" className="label">
          مرحله
        </label>
        {/* Keyed on the saved value: React resets forms after an action, and a
            select only picks up a new default when it is re-created. */}
        <select
          key={status}
          id="status"
          name="status"
          defaultValue={status}
          className="input"
        >
          {Object.entries(APPLICATION_STATUSES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="label">امتیاز</span>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(null)}>
          {[1, 2, 3, 4, 5].map((n) => {
            const filled = n <= (hover ?? rating ?? 0);
            return (
              <button
                key={n}
                type="button"
                aria-label={`${fa(n)} ستاره`}
                aria-pressed={rating === n}
                onMouseEnter={() => setHover(n)}
                onClick={() => setRating(rating === n ? null : n)}
                className="cursor-pointer rounded-md p-1 transition hover:scale-110"
              >
                <Star
                  className={cn(
                    "size-6",
                    filled ? "fill-amber-400 text-amber-400" : "text-zinc-300",
                  )}
                />
              </button>
            );
          })}
          <span className="ms-2 text-xs text-zinc-500">
            {rating ? `${fa(rating)} از ۵` : "بدون امتیاز"}
          </span>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="label">
          یادداشت داخلی
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={6}
          maxLength={5000}
          defaultValue={notes}
          placeholder="بازخورد مصاحبه، گام‌های بعدی و…"
          className="input"
        />
        <p className="hint">فقط برای منابع انسانی قابل مشاهده است و به متقاضی نمایش داده نمی‌شود.</p>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-brand">
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          ذخیره بررسی
        </button>
        {state.message && !pending && (
          <span
            role="status"
            className={cn(
              "inline-flex items-center gap-1.5 text-sm font-medium",
              state.ok ? "text-brand-700" : "text-red-600",
            )}
          >
            {state.ok ? <Check className="size-4" /> : <CircleAlert className="size-4" />}
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}

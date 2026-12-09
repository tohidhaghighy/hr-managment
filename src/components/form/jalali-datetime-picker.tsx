"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import {
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  type JalaliDateTime,
  faDigits,
  formatJalaliLong,
  jalaliMonthLength,
  jalaliWeekday,
  toZonedJalali,
  zonedJalaliToDate,
} from "@/lib/jalali";
import { cn } from "@/lib/utils";

type View = { jy: number; jm: number };

function shiftMonth({ jy, jm }: View, delta: number): View {
  const index = jy * 12 + (jm - 1) + delta;
  return { jy: Math.floor(index / 12), jm: (index % 12) + 1 };
}

/**
 * Solar Hijri (Jalali) date & time picker. `value` and `onChange` use ISO
 * (UTC) strings; everything shown is Tehran time in the Persian calendar.
 */
export function JalaliDateTimePicker({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (iso: string) => void;
  invalid?: boolean;
}) {
  const parsed = value ? new Date(value) : null;
  const date = parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
  const selected = date ? toZonedJalali(date) : null;

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>({ jy: 1400, jm: 1 });
  const [today, setToday] = useState<JalaliDateTime | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function toggle() {
    if (!open) {
      const now = toZonedJalali(new Date());
      const base = selected ?? now;
      setToday(now);
      setView({ jy: base.jy, jm: base.jm });
    }
    setOpen(!open);
  }

  const emit = (next: JalaliDateTime) => onChange(zonedJalaliToDate(next).toISOString());

  const pickDay = (jd: number) =>
    emit({
      jy: view.jy,
      jm: view.jm,
      jd,
      // A newly chosen day defaults to the end of that day.
      hour: selected?.hour ?? 23,
      minute: selected?.minute ?? 59,
    });

  const setTime = (patch: Partial<Pick<JalaliDateTime, "hour" | "minute">>) => {
    const base = selected ?? today;
    if (base) emit({ ...base, ...patch });
  };

  const length = jalaliMonthLength(view.jy, view.jm);
  const offset = jalaliWeekday(view.jy, view.jm, 1);
  const isViewed = (j: JalaliDateTime | null, jd: number) =>
    j !== null && j.jy === view.jy && j.jm === view.jm && j.jd === jd;

  const navButton =
    "grid size-8 cursor-pointer place-items-center rounded-lg text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900";

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        id={id}
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "input flex cursor-pointer items-center gap-2.5 text-start",
          invalid && "border-red-300 focus:border-red-600 focus:ring-red-500/15",
        )}
      >
        <CalendarDays className="size-4 shrink-0 text-orange-500" />
        <span className={cn("flex-1 leading-6", !date && "text-zinc-400")}>
          {date ? formatJalaliLong(date) : "انتخاب تاریخ و ساعت"}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="انتخاب تاریخ و ساعت"
          className="absolute inset-x-0 top-full z-50 mt-2 min-w-72 rounded-2xl border border-zinc-200 bg-surface p-3 shadow-lift"
        >
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              aria-label="ماه قبل"
              className={navButton}
              onClick={() => setView(shiftMonth(view, -1))}
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-900">
              <select
                aria-label="ماه"
                value={view.jm}
                onChange={(event) => setView({ ...view, jm: Number(event.target.value) })}
                className="cursor-pointer rounded-lg bg-transparent px-1 py-1 font-bold outline-none hover:bg-zinc-100"
              >
                {JALALI_MONTHS.map((name, i) => (
                  <option key={name} value={i + 1} className="bg-surface">
                    {name}
                  </option>
                ))}
              </select>
              <select
                aria-label="سال"
                value={view.jy}
                onChange={(event) => setView({ ...view, jy: Number(event.target.value) })}
                className="cursor-pointer rounded-lg bg-transparent px-1 py-1 font-bold outline-none hover:bg-zinc-100"
              >
                {Array.from({ length: 13 }, (_, i) => view.jy - 6 + i).map((year) => (
                  <option key={year} value={year} className="bg-surface">
                    {faDigits(year)}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-label="ماه بعد"
              className={navButton}
              onClick={() => setView(shiftMonth(view, 1))}
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>

          <div className="mt-2 grid grid-cols-7 text-center text-xs font-medium text-zinc-400">
            {JALALI_WEEKDAYS.map((day) => (
              <span key={day} className="py-1.5">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5">
            {Array.from({ length: offset }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length }, (_, i) => i + 1).map((jd) => {
              const isSelected = isViewed(selected, jd);
              const isToday = isViewed(today, jd);
              return (
                <button
                  key={jd}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => pickDay(jd)}
                  className={cn(
                    "mx-auto grid size-9 cursor-pointer place-items-center rounded-full text-sm transition",
                    isSelected
                      ? "bg-orange-600 font-bold text-white"
                      : isToday
                        ? "font-bold text-brand-700 ring-1 ring-brand-300 ring-inset hover:bg-brand-50"
                        : "text-zinc-700 hover:bg-zinc-100",
                  )}
                >
                  {faDigits(jd)}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-zinc-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
              <Clock className="size-3.5" />
              ساعت
            </span>
            {/* Hours on the left of minutes, as a clock reads. */}
            <div dir="ltr" className="flex items-center gap-1 text-sm font-semibold text-zinc-900">
              <select
                aria-label="ساعت"
                value={selected?.hour ?? 23}
                disabled={!selected}
                onChange={(event) => setTime({ hour: Number(event.target.value) })}
                className="cursor-pointer rounded-lg border border-zinc-200 bg-surface px-2 py-1.5 outline-none focus:border-brand-500 disabled:opacity-50"
              >
                {Array.from({ length: 24 }, (_, hour) => (
                  <option key={hour} value={hour}>
                    {faDigits(hour, 2)}
                  </option>
                ))}
              </select>
              :
              <select
                aria-label="دقیقه"
                value={selected?.minute ?? 59}
                disabled={!selected}
                onChange={(event) => setTime({ minute: Number(event.target.value) })}
                className="cursor-pointer rounded-lg border border-zinc-200 bg-surface px-2 py-1.5 outline-none focus:border-brand-500 disabled:opacity-50"
              >
                {Array.from({ length: 60 }, (_, minute) => (
                  <option key={minute} value={minute}>
                    {faDigits(minute, 2)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => today && setView({ jy: today.jy, jm: today.jm })}
            >
              برو به امروز
            </button>
            <button type="button" className="btn btn-sm btn-brand" onClick={() => setOpen(false)}>
              تأیید
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

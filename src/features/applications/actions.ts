"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/session";
import { type FormState, longText, text } from "@/lib/form";
import { isKeyOf } from "@/lib/utils";
import { execute, queryOne } from "@/server/db";
import { refreshAll, removeResumes } from "@/server/mutations";
import { APPLICATION_STATUSES } from "./constants";

export async function updateApplicationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const id = Number(text(formData, "id", 12));
  const status = text(formData, "status", 12);
  const ratingRaw = text(formData, "rating", 2);
  const notes = longText(formData, "notes", 5000);

  if (!Number.isInteger(id) || !isKeyOf(APPLICATION_STATUSES, status)) {
    return { ok: false, message: "درخواست نامعتبر است." };
  }
  const rating = ratingRaw ? Number(ratingRaw) : null;
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    return { ok: false, message: "امتیاز باید بین ۱ تا ۵ باشد." };
  }

  const { changes } = execute(
    "UPDATE applications SET status = ?, rating = ?, notes = ?, updated_at = ? WHERE id = ?",
    status,
    rating,
    notes,
    new Date().toISOString(),
    id,
  );
  if (!changes) return { ok: false, message: "این درخواست دیگر وجود ندارد." };

  refreshAll();
  return { ok: true, message: "تغییرات ذخیره شد." };
}

export async function deleteApplicationAction(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id", 12));
  if (!Number.isInteger(id)) return;
  const row = queryOne<{ resume_file: string }>(
    "SELECT resume_file FROM applications WHERE id = ?",
    id,
  );
  if (row) {
    execute("DELETE FROM applications WHERE id = ?", id);
    await removeResumes([row.resume_file]);
  }
  refreshAll();
  redirect("/admin/applications?notice=deleted");
}

"use server";

import { requireAdmin } from "@/features/auth/session";
import { type FormState, snapshot, text } from "@/lib/form";
import { execute, queryOne } from "@/server/db";
import { refreshAll, uniqueSlug } from "@/server/mutations";

export async function saveCategoryAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const values = snapshot(formData);
  const idRaw = text(formData, "id", 12);
  const id = idRaw ? Number(idRaw) : null;
  const name = text(formData, "name", 60);
  const description = text(formData, "description", 200);

  if (name.length < 2) {
    return {
      ok: false,
      values,
      errors: { name: "نام باید حداقل ۲ حرف باشد." },
    };
  }

  const clash = queryOne<{ id: number }>(
    "SELECT id FROM categories WHERE lower(name) = lower(?)",
    name,
  );
  if (clash && clash.id !== id) {
    return {
      ok: false,
      values,
      errors: { name: "دسته‌بندی دیگری با این نام وجود دارد." },
    };
  }

  if (id === null) {
    execute(
      "INSERT INTO categories (name, slug, description, created_at) VALUES (?, ?, ?, ?)",
      name,
      uniqueSlug("categories", name, "category"),
      description,
      new Date().toISOString(),
    );
  } else {
    execute(
      "UPDATE categories SET name = ?, description = ? WHERE id = ?",
      name,
      description,
      id,
    );
  }

  refreshAll();
  return {
    ok: true,
    message: id === null ? "دسته‌بندی اضافه شد." : "ذخیره شد.",
    // A changing value lets the "add" form reset itself after each success.
    reference: String(Date.now()),
  };
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id", 12));
  if (!Number.isInteger(id)) return;
  // Jobs in this category become uncategorised (ON DELETE SET NULL).
  execute("DELETE FROM categories WHERE id = ?", id);
  refreshAll();
}

"use server";

import { redirect } from "next/navigation";
import { type FormState, text } from "@/lib/form";
import { login, logout } from "./session";

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const username = text(formData, "username", 100);
  const password = String(formData.get("password") ?? "");
  const values = { username };

  if (!username || !password) {
    return { ok: false, values, message: "نام کاربری و رمز عبور را وارد کنید." };
  }

  const result = await login(username, password);
  if (!result.ok) {
    const message = {
      invalid: "نام کاربری یا رمز عبور اشتباه است.",
      locked: "تعداد تلاش‌ها بیش از حد مجاز است. لطفاً ۱۵ دقیقه دیگر دوباره تلاش کنید.",
      not_configured:
        "حساب مدیر تنظیم نشده است. مقادیر ADMIN_USERNAME و ADMIN_PASSWORD را در فایل .env.local قرار دهید و برنامه را دوباره اجرا کنید.",
    }[result.reason];
    return { ok: false, values, message };
  }
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

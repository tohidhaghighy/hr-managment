/** Shared shape returned by Server Actions to `useActionState`. */
export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
  reference?: string;
};

export const EMPTY_STATE: FormState = {};

export function text(formData: FormData, name: string, max = 500) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Multi-line text: keeps line breaks, normalises Windows newlines. */
export function longText(formData: FormData, name: string, max = 10000) {
  const value = formData.get(name);
  return typeof value === "string"
    ? value.replace(/\r\n/g, "\n").trim().slice(0, max)
    : "";
}

/** Persian (۰-۹) and Arabic (٠-٩) digits → ASCII digits. */
export function toLatinDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function optionalInt(raw: string) {
  const value = toLatinDigits(raw).replace(/[,٬\s]/g, "");
  if (value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : NaN;
}

/** String-only snapshot of a form, so inputs can be refilled after an error. */
export function snapshot(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

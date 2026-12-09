import fs from "node:fs/promises";
import path from "node:path";
import { getAdmin } from "@/features/auth/session";
import { UPLOAD_DIR, queryOne } from "@/server/db";

/** Résumés live outside `public/` and are only served to a signed-in admin. */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/resumes/[id]">,
) {
  if (!(await getAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const row = /^\d+$/.test(id)
    ? queryOne<{ resume_file: string; resume_name: string; resume_mime: string }>(
        "SELECT resume_file, resume_name, resume_mime FROM applications WHERE id = ?",
        Number(id),
      )
    : undefined;
  if (!row) return new Response("Not found", { status: 404 });

  let file: Buffer;
  try {
    file = await fs.readFile(path.join(UPLOAD_DIR, path.basename(row.resume_file)));
  } catch {
    return new Response("File is missing", { status: 404 });
  }

  const inline =
    new URL(request.url).searchParams.has("inline") &&
    row.resume_mime === "application/pdf";
  const asciiName = row.resume_name.replace(/[^\x20-\x7e]|["\\]/g, "_");

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": row.resume_mime,
      "Content-Length": String(file.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(row.resume_name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}

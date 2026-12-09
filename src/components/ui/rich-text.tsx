import { sanitizeRich } from "@/lib/rich-text";

/** Renders job content written in the admin editor (sanitised on the server). */
export function RichText({ text }: { text: string }) {
  return (
    <div className="rich" dangerouslySetInnerHTML={{ __html: sanitizeRich(text) }} />
  );
}

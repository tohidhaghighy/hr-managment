import { buildLlmsText } from "@/features/jobs/llms";

/** /llms-full.txt — every open position with its complete text, as Markdown. */
export function GET() {
  return buildLlmsText({ full: true });
}

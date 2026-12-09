import { buildLlmsText } from "@/features/jobs/llms";

/** /llms.txt — a concise, link-rich summary of the site for AI assistants. */
export function GET() {
  return buildLlmsText({ full: false });
}

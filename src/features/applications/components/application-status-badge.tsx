import { Badge, type Tone } from "@/components/ui";
import { isKeyOf } from "@/lib/utils";
import { APPLICATION_STATUSES } from "../constants";

const APPLICATION_TONES: Record<string, Tone> = {
  new: "blue",
  reviewing: "amber",
  interview: "violet",
  offer: "brand",
  hired: "brand",
  rejected: "red",
};

export function ApplicationStatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={APPLICATION_TONES[status] ?? "neutral"} dot>
      {isKeyOf(APPLICATION_STATUSES, status)
        ? APPLICATION_STATUSES[status]
        : status}
    </Badge>
  );
}

import { Badge } from "@/components/ui";
import { isKeyOf } from "@/lib/utils";
import { JOB_STATUSES } from "../constants";

/** A published job whose expiry has passed is shown as expired. */
export function JobStatusBadge({
  status,
  expired,
}: {
  status: string;
  expired: boolean;
}) {
  if (status === "published" && expired)
    return (
      <Badge tone="amber" dot>
        منقضی‌شده
      </Badge>
    );
  if (status === "published")
    return (
      <Badge tone="brand" dot>
        فعال
      </Badge>
    );
  if (status === "closed")
    return (
      <Badge tone="red" dot>
        بسته‌شده
      </Badge>
    );
  return (
    <Badge dot>{isKeyOf(JOB_STATUSES, status) ? JOB_STATUSES[status] : status}</Badge>
  );
}

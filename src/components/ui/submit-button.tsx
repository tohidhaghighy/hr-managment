"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/** Submit button that shows a spinner while its form's action is running. */
export function SubmitButton({
  children,
  pendingLabel,
  className = "btn btn-brand",
  confirm,
  title,
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
  /** When set, asks the user to confirm before the form is submitted. */
  confirm?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      title={title}
      className={cn(className)}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {pending && <LoaderCircle className="size-4 animate-spin" />}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

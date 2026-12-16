"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ label, pendingLabel, disabled = false }: {
  label: string; pendingLabel: string; disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return <>
    <button className="admin-primary" type="submit" disabled={disabled || pending} aria-busy={pending}>
      {pending && <span className="admin-spinner" aria-hidden="true" />}
      {pending ? pendingLabel : label}
    </button>
    <span className="admin-sr-only" role="status">{pending ? pendingLabel : ""}</span>
  </>;
}

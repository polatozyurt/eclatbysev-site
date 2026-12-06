"use client";

// A button that asks before it submits, for steps that are hard to undo.
export function Confirm({ action, ref_, to, label, message }: { action: (f: FormData) => Promise<void>; ref_: string; to: string; label: string; message: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      <input type="hidden" name="ref" value={ref_} />
      <input type="hidden" name="to" value={to} />
      <button className="danger">{label}</button>
    </form>
  );
}

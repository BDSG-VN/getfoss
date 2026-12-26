"use client";
/** A submit button that asks first. */
export function ConfirmButton({ ask, children, ...rest }: { ask: string; name: string; value: string; children: React.ReactNode }) {
  return <button {...rest} type="submit" className="btn-2" onClick={(e) => { if (!confirm(ask)) e.preventDefault(); }}>{children}</button>;
}

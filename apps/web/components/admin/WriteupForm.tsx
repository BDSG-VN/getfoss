"use client";
import { startTransition, useActionState } from "react";
import { saveWriteup } from "@/app/(admin)/admin/actions";

const FIELDS = [
  ["about", "About", "Two short paragraphs, with an empty line between them.", 8],
  ["features", "Key features", "One per line. Filled in from the README: reword each one, and drop those that don’t matter.", 7],
  ["who", "Who it is for", "", 3],
  ["setup", "Getting started", "One step per line.", 5],
  ["compare", "How it compares", "Name alternatives, and say when they are better.", 4],
] as const;

export function WriteupForm({ app, values }: { app: string; values: Record<(typeof FIELDS)[number][0], string> }) {
  const [state, action, pending] = useActionState(saveWriteup, undefined);
  return (
    // onSubmit, not action=: React would reset the fields after an error and lose the text
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => action(f)); }}>
      <input type="hidden" name="app" value={app} />
      {FIELDS.map(([id, label, hint, rows]) => (
        <div className="adm-field" key={id}>
          <label htmlFor={id}>{label}</label>
          <textarea id={id} name={id} rows={rows} defaultValue={values[id]} maxLength={6000} />
          {hint && <small>{hint}</small>}
        </div>
      ))}
      {state?.error && <p className="check-msg bad" role="alert">{state.error}</p>}
      {state?.ok && <p className="check-msg ok" role="status">{state.ok}</p>}
      <button type="submit" className="btn-dl" disabled={pending}>{pending ? "Checking…" : "Publish"}</button>
    </form>
  );
}

"use client";
import { useId, useState } from "react";

/** Tabs whose panels are all in the page's HTML, so nothing is hidden from search engines or readers without scripts. */
export function Tabs({ label, tabs }: { label: string; tabs: { id: string; label: string; body: React.ReactNode }[] }) {
  const id = useId();
  const [on, setOn] = useState(0);
  const go = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (on + step + tabs.length) % tabs.length;
    setOn(next);
    document.getElementById(`${id}t${next}`)?.focus();
  };
  return (
    <>
      <div className="cm-tabs" role="tablist" aria-label={label} onKeyDown={go}>
        {tabs.map((t, i) => (
          <button key={t.id} id={`${id}t${i}`} type="button" role="tab" aria-selected={i === on} aria-controls={`${id}p${i}`} tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)}>{t.label}</button>
        ))}
      </div>
      {tabs.map((t, i) => <div key={t.id} id={`${id}p${i}`} role="tabpanel" aria-labelledby={`${id}t${i}`} hidden={i !== on}>{t.body}</div>)}
    </>
  );
}

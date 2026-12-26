"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { withLocale } from "@/lib/i18n";
import { useLocale } from "@/lib/useLocale";
import { isMine, send, writerKey } from "./mine";

/** Helpful, report and (for your own posts) delete. */
export function PostActions({ id, votes, team, leaveTo }: { id: string; votes: number; team?: boolean; /** where to go after deleting the page's own post */ leaveTo?: string }) {
  const router = useRouter();
  const locale = useLocale();
  const [own, setOwn] = useState(false);
  const [count, setCount] = useState(votes);
  const [voted, setVoted] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => setOwn(isMine(id)), [id]);
  useEffect(() => setCount(votes), [votes]);

  async function run(action: "vote" | "report" | "delete") {
    if (action === "report" && !confirm("Report this post to the GetFoss team?")) return;
    if (action === "delete" && !confirm("Delete your post? This can’t be undone.")) return;
    const r = await send({ action, id, key: writerKey() });
    if (!r.ok) return setNote(r.error ?? "Something went wrong.");
    if (action === "vote") { setCount(r.votes ?? count); setVoted(true); }
    if (action === "report") setNote("Reported. Thank you.");
    if (action === "delete") {
      setNote("Deleted.");
      if (leaveTo) router.push(withLocale(leaveTo, locale));
      router.refresh();
    }
  }

  return (
    <div className="cm-acts">
      {own
        ? <>{count > 0 && <span>{count} found this helpful</span>}<button type="button" onClick={() => run("delete")}>Delete</button></>
        : <>
            <button type="button" onClick={() => run("vote")} disabled={voted} aria-pressed={voted}>Helpful{count > 0 && ` (${count})`}</button>
            {!team && <button type="button" onClick={() => run("report")}>Report</button>}
          </>}
      {note && <span role="status">{note}</span>}
    </div>
  );
}

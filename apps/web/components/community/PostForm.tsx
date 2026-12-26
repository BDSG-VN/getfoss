"use client";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { LIMITS, TOPIC_ORDER, TOPICS, type Kind, type TopicId } from "@/lib/community-shared";
import { withLocale } from "@/lib/i18n";
import { useLocale } from "@/lib/useLocale";
import { Icon } from "../Icon";
import { addMine, savedName, saveName, send, writerKey } from "./mine";

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const COPY: Record<Kind, { label: string; hint: string; send: string }> = {
  review: { label: "Your review", hint: "What do you use it for? What works well, and what doesn’t?", send: "Post review" },
  thread: { label: "Your post", hint: "Give enough detail for someone to answer: device, app version, what you tried.", send: "Post discussion" },
  reply: { label: "Your reply", hint: "Write a helpful answer", send: "Post reply" },
};

/** Writes a review, a discussion or a reply. No account: the name is optional. */
export function PostForm({ kind, repo, appName, thread, topic, pickApp, suggestions = [] }: {
  kind: Kind; repo?: string; appName?: string; thread?: string; topic?: TopicId;
  /** show the app field, for discussions started from the community */
  pickApp?: boolean; suggestions?: string[];
}) {
  const id = useId();
  const router = useRouter();
  const locale = useLocale();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [app, setApp] = useState(repo ?? "");
  const [options, setOptions] = useState(suggestions);
  const [about, setAbout] = useState<TopicId>(topic ?? (repo ? "apps" : "general"));
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => setName(savedName()), []);

  // app names while typing in the app field
  useEffect(() => {
    if (!pickApp || app.trim().length < 2 || app.includes("/")) return;
    const stop = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(app.trim())}`, { signal: stop.signal })
        .then((r) => r.json())
        .then((hits: { owner: string; name: string }[]) => Array.isArray(hits) && setOptions(hits.map((h) => `${h.owner}/${h.name}`)))
        .catch(() => {});
    }, 200);
    return () => { clearTimeout(t); stop.abort(); };
  }, [app, pickApp]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (kind === "review" && !rating) return setMsg({ ok: false, text: "Choose a rating from 1 to 5 stars." });
    setBusy(true);
    setMsg(null);
    const r = await send({ action: "post", kind, name, body, rating: rating || undefined, title, topic: about, repo: pickApp ? app : repo, thread, website, key: writerKey() });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error ?? "Something went wrong." });
    saveName(name.trim());
    if (r.id) addMine(r.id);
    setBody("");
    setTitle("");
    setRating(0);
    if (r.path) return router.push(withLocale(r.path, locale));
    setMsg({ ok: true, text: r.live ? "Posted. Thank you!" : "Thank you! Your post appears here once we have checked it." });
    if (r.live) router.refresh();
  }

  const c = COPY[kind];
  const min = kind === "reply" ? LIMITS.replyMin : LIMITS.bodyMin;
  return (
    <form className="cm-form" onSubmit={submit}>
      {kind === "review" && (
        <fieldset className="cm-rate">
          <legend>Your rating{appName && <> of <span translate="no">{appName}</span></>}</legend>
          <div>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= rating ? "on" : ""}>
                <input type="radio" name={`${id}r`} value={n} checked={rating === n} onChange={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}: ${WORDS[n]}`} />
                <Icon n="star" size={28} filled />
              </label>
            ))}
            <span>{WORDS[rating]}</span>
          </div>
        </fieldset>
      )}
      {kind === "thread" && pickApp && (
        <>
          <label htmlFor={`${id}topic`}>Topic</label>
          <select id={`${id}topic`} value={about} onChange={(e) => setAbout(e.target.value as TopicId)}>
            {TOPIC_ORDER.map((t) => <option key={t} value={t}>{TOPICS[t].label}</option>)}
          </select>
          <small>{TOPICS[about].hint}</small>
          <label htmlFor={`${id}app`}>App (optional)</label>
          <input id={`${id}app`} list={`${id}apps`} value={app} onChange={(e) => setApp(e.target.value)} placeholder="Type a name, then pick from the list" maxLength={140} autoComplete="off" spellCheck={false} translate="no" />
          <datalist id={`${id}apps`}>{options.map((o) => <option key={o} value={o} />)}</datalist>
        </>
      )}
      {kind === "thread" && (
        <>
          <label htmlFor={`${id}title`}>Title</label>
          <input id={`${id}title`} value={title} onChange={(e) => setTitle(e.target.value)} minLength={LIMITS.titleMin} maxLength={LIMITS.title} required placeholder="Ask or say it in one line" />
        </>
      )}
      <label htmlFor={`${id}body`}>{c.label}</label>
      <textarea id={`${id}body`} value={body} onChange={(e) => setBody(e.target.value)} rows={kind === "thread" ? 7 : 4} minLength={min} maxLength={LIMITS.body} required placeholder={c.hint} />
      <label htmlFor={`${id}name`}>Name (optional)</label>
      <input id={`${id}name`} value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.name} placeholder="Anonymous" autoComplete="nickname" />
      <input className="cm-trap" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="cm-send">
        <button type="submit" disabled={busy}>{busy ? "Posting…" : c.send}</button>
        <small>No account needed. Leave out personal details. See the <Link className="link" href="/terms#community">community rules</Link>.</small>
      </div>
      {msg && <p className={`check-msg ${msg.ok ? "ok" : "bad"}`} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
    </form>
  );
}

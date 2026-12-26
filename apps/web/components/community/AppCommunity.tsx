import Link from "@/components/Link";
import type { ReviewSummary } from "@/lib/community";
import type { ThreadSummary } from "@/lib/community-shared";
import { Post, ThreadRow } from "./Post";
import { PostForm } from "./PostForm";
import { Stars } from "./Stars";
import { Tabs } from "./Tabs";

const FIRST = 8;

/** Reviews and discussions on an app's page. */
export function AppCommunity({ repo, name, r, threads }: { repo: string; name: string; r: ReviewSummary; threads: ThreadSummary[] }) {
  const reviews = (
    <>
      {r.count > 0 ? (
        <div className="cm-sum">
          <div><b>{r.average.toFixed(1)}</b><Stars value={r.average} size={18} /><span>{r.count} {r.count === 1 ? "review" : "reviews"}</span></div>
          <ul>
            {[5, 4, 3, 2, 1].map((n) => (
              <li key={n} aria-label={`${n} stars: ${r.stars[n - 1]}`}><span>{n}</span><i><i style={{ width: `${(r.stars[n - 1] / r.count) * 100}%` }} /></i><span>{r.stars[n - 1]}</span></li>
            ))}
          </ul>
        </div>
      ) : <p className="cm-none">No reviews yet. If you use <span translate="no">{name}</span>, tell others how it works for you.</p>}
      {r.reviews.slice(0, FIRST).map((p) => <Post key={p.id} p={p} />)}
      {r.reviews.length > FIRST && (
        <details className="more"><summary>{r.reviews.length - FIRST} more reviews</summary>{r.reviews.slice(FIRST, 100).map((p) => <Post key={p.id} p={p} />)}</details>
      )}
      <details className="cm-write"><summary>Write a review</summary><PostForm kind="review" repo={repo} appName={name} /></details>
    </>
  );
  const talk = (
    <>
      {threads.length > 0
        ? <ul className="cm-list">{threads.slice(0, 10).map((t) => <ThreadRow key={t.id} t={t} showApp={false} />)}</ul>
        : <p className="cm-none">No discussions yet. Ask a question or share a tip about <span translate="no">{name}</span>.</p>}
      <details className="cm-write"><summary>Start a discussion</summary><PostForm kind="thread" repo={repo} topic="apps" /></details>
      <p className="cm-all"><Link className="link" href="/community">All community discussions</Link></p>
    </>
  );
  return (
    <section className="card pad o4 cm" id="community">
      <h2 className="h2">Reviews and discussion</h2>
      <Tabs label="Reviews and discussion" tabs={[
        { id: "reviews", label: `Reviews (${r.count})`, body: reviews },
        { id: "talk", label: `Discussion (${threads.length})`, body: talk },
      ]} />
    </section>
  );
}

import Link from "next/link";
import { moderate, saveCommunity } from "../../actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Rank } from "@/components/admin/Rank";
import { DailyChart, Insights, Metrics, pct, pickRange, ReportHead, topOf, type Metric } from "@/components/admin/Report";
import { TabCard } from "@/components/admin/TabCard";
import { getCommunitySettings, getPosts, votesOf, type Post } from "@/lib/community";
import { threadPath, TOPICS } from "@/lib/community-shared";
import { loadDays } from "@/lib/admin/stats";
import { ago } from "@/lib/format";

export const metadata = { title: "Community" };
export const dynamic = "force-dynamic";

const BASE = "/admin/community";
const VIEWS = [["pending", "To check"], ["live", "Published"], ["reported", "Reported"], ["rejected", "Rejected"]] as const;
const KINDS = [["thread", "Discussions"], ["reply", "Replies"], ["review", "Reviews"]] as const;
const count = (rows: string[]): [string, number][] => {
  const m = new Map<string, number>();
  for (const r of rows) m.set(r, (m.get(r) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
};

export default async function CommunityAdmin({ searchParams }: { searchParams: Promise<{ days?: string; m?: string; view?: string }> }) {
  const sp = await searchParams;
  const days = pickRange(sp.days);
  const [all, posts, s] = await Promise.all([loadDays(days * 2), getPosts(), getCommunitySettings()]);
  const dates = all.slice(-days).map((x) => x.day);
  const earlier = all.slice(0, days).map((x) => x.day);
  const perDay = (list: Post[], range: string[]) => range.map((d) => list.filter((p) => p.at.startsWith(d)).length);
  const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
  const visits = all.map(({ d }) => Object.entries(d.pages).reduce((n, [k, v]) => (k === "/community" || k.startsWith("/community/") ? n + v : n), 0));

  const metrics: Metric[] = [
    ...KINDS.map(([id, label]) => {
      const list = posts.filter((p) => p.kind === id);
      const values = perDay(list, dates);
      return { id, label, values, total: sum(values), before: sum(perDay(list, earlier)) };
    }),
    { id: "views", label: "Community page views", values: visits.slice(-days), total: sum(visits.slice(-days)), before: sum(visits.slice(0, days)) },
  ];
  const metric = metrics.find((m) => m.id === sp.m) ?? metrics[0];

  const byId = new Map(posts.map((p) => [p.id, p]));
  const recent = posts.filter((p) => p.at.slice(0, 10) >= dates[0]);
  const live = posts.filter((p) => p.status === "live");
  const repoOf = (p: Post) => p.repo ?? byId.get(p.thread ?? "")?.repo;
  const apps = count(recent.map(repoOf).filter((r): r is string => !!r));
  const topics = count(recent.filter((p) => p.kind === "thread").map((p) => TOPICS[p.topic ?? "general"].label));
  const ratings = live.filter((p) => p.kind === "review");
  const answered = new Set(live.filter((p) => p.kind === "reply").map((p) => p.thread));
  const threads = live.filter((p) => p.kind === "thread");
  const busiest = count(recent.filter((p) => p.kind === "reply").map((p) => byId.get(p.thread!)?.title ?? "Deleted"));
  const held = count(recent.filter((p) => p.why).map((p) => p.why!));
  const decided = recent.filter((p) => p.status !== "pending" && !p.team);

  const inView = (p: Post, v: string) => (v === "reported" ? p.reports.length > 0 : p.status === v);
  const view = VIEWS.find(([id]) => id === sp.view)?.[0] ?? "pending";
  const rows = posts.filter((p) => inView(p, view)).sort((a, b) => (view === "pending" ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at))).slice(0, 100);

  return (
    <>
      <ReportHead title="Community" sub={`Reviews, discussions and replies · ${days} days to ${dates.at(-1)}`} base={BASE} days={days} metric={metric.id} />

      <section className="card adm-table" id="posts">
        <div className="rep-tabs" style={{ padding: "12px 20px 0", marginBottom: 0 }}>
          {VIEWS.map(([id, label]) => <Link key={id} href={`${BASE}?view=${id}&days=${days}`} aria-current={id === view ? "page" : undefined}>{label} ({posts.filter((p) => inView(p, id)).length})</Link>)}
        </div>
        {rows.length === 0 && <p className="empty" style={{ margin: 16 }}>{view === "pending" ? "Nothing to check." : "Nothing here."}</p>}
        {rows.map((p) => {
          const parent = p.thread ? byId.get(p.thread) : undefined;
          const where = p.kind === "review" ? `/app/${p.repo}#community` : p.kind === "thread" ? threadPath(p) : parent ? `${threadPath(parent)}#p-${p.id}` : "/community";
          return (
            <div className="adm-row" key={p.id}>
              <div className="adm-main-cell">
                <span className="adm-name">{p.kind === "review" ? `${p.rating} / 5 for ${p.repo}` : p.kind === "thread" ? p.title : `Reply to: ${parent?.title ?? "deleted discussion"}`}</span>
                <p className="adm-post">{p.body}</p>
                <span className="adm-sub">{p.name} · {ago(p.at)}{p.kind === "thread" && ` · ${TOPICS[p.topic ?? "general"].label}`}{p.kind === "thread" && p.repo && ` · ${p.repo}`}{votesOf(p) > 0 && ` · ${votesOf(p)} helpful`}{p.reports.length > 0 && ` · ${p.reports.length} reports`}</span>
                {(p.why || p.team || p.pinned || p.locked) && <span className="adm-badges">{p.why && <i className="warn">{p.why}</i>}{p.team && <i className="ok">Team</i>}{p.pinned && <i>Pinned</i>}{p.locked && <i>Closed</i>}</span>}
              </div>
              <form action={moderate} className="adm-acts">
                <input type="hidden" name="id" value={p.id} />
                {(p.status !== "live" || p.reports.length > 0) && <button className="btn-dl" name="decision" value="approve" type="submit">{p.status === "live" ? "Keep" : "Approve"}</button>}
                {p.status !== "rejected" && <button className="btn-2" name="decision" value="reject" type="submit">Reject</button>}
                {p.status === "live" && p.kind === "thread" && <><button className="btn-2" name="decision" value="pin" type="submit">{p.pinned ? "Unpin" : "Pin"}</button><button className="btn-2" name="decision" value="lock" type="submit">{p.locked ? "Reopen" : "Close"}</button></>}
                {p.who && p.status !== "live" && !s.blocked.includes(p.who) && <ConfirmButton name="decision" value="block" ask="Reject this post and block its writer from posting?">Block writer</ConfirmButton>}
                {p.status !== "pending" && <ConfirmButton name="decision" value="delete" ask={`Delete this ${p.kind === "thread" ? "discussion and its replies" : "post"} for good?`}>Delete</ConfirmButton>}
                {p.status === "live" && <Link className="btn-2" href={where} target="_blank">View</Link>}
              </form>
            </div>
          );
        })}
      </section>

      <Metrics metrics={metrics} on={metric.id} base={BASE} days={days} />
      <DailyChart metrics={metrics} on={metric.id} dates={dates} empty="Nothing was posted or viewed in this period." />
      <Insights items={[
        { label: "Average rating", value: ratings.length ? (ratings.reduce((n, p) => n + p.rating!, 0) / ratings.length).toFixed(1) : "—", note: `${ratings.length} published reviews` },
        { label: "Discussions answered", value: pct(threads.filter((t) => answered.has(t.id)).length, threads.length), note: `${threads.length} published discussions` },
        { label: "Approved", value: pct(decided.filter((p) => p.status === "live").length, decided.length), note: "Of posts decided in this period" },
        { label: "Most discussed app", value: topOf(apps), note: apps[0] ? `${apps[0][1]} posts` : "None yet" },
      ]} />
      <div className="adm-cols">
        <TabCard title="Activity" tabs={[
          { label: "Apps", body: <Rank rows={apps} link={(k) => `/app/${k}`} /> },
          { label: "Topics", body: <Rank rows={topics} /> },
          { label: "Busiest discussions", body: <Rank rows={busiest} /> },
          { label: "Why posts were held", body: <Rank rows={held} /> },
        ]} />
        <section className="card pad">
          <h2 className="h2">Settings</h2>
          <form action={saveCommunity} className="adm-form" key={JSON.stringify(s)}>
            <label className="adm-check"><input type="checkbox" name="open" defaultChecked={s.open} /> Visitors can post</label>
            <label className="adm-check"><input type="checkbox" name="review" defaultChecked={s.review} /> Check every post before it appears</label>
            <p className="adm-hint">With checking off, clean posts appear at once. Posts with links, contact details, rude words or risky topics are held, and deleted after 30 days if nobody approves them.</p>
            {s.blocked.length > 0 && <label className="adm-check"><input type="checkbox" name="unblock" /> Unblock all {s.blocked.length} blocked writers</label>}
            <button type="submit" className="btn-dl">Save</button>
          </form>
        </section>
      </div>
      <p className="adm-hint">While you are signed in here, posts you write on the site are published at once as “GetFoss team”. Deleted posts leave these counts.</p>
    </>
  );
}

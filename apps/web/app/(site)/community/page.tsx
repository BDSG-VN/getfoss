import type { Metadata } from "next";
import Link from "@/components/Link";
import { AppIcon } from "@/components/AppIcon";
import { JsonLd } from "@/components/JsonLd";
import { Post, ThreadRow } from "@/components/community/Post";
import { ensureRuntime } from "@/lib/admin/runtime";
import { INDEX_COMMUNITY_AT, latestReviews, listThreads, worthIndexing, type Sort } from "@/lib/community";
import { isTopic, threadPath, TOPIC_ORDER, TOPICS } from "@/lib/community-shared";
import { appDisplayTitle } from "@/lib/format";
import { appPlatform } from "@/lib/icon";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { trendingApps } from "@/lib/trending";

export const dynamic = "force-dynamic";

type Query = Promise<{ topic?: string; sort?: string; page?: string }>;
const PER_PAGE = 25;
const SORTS: { id: Sort; label: string }[] = [{ id: "active", label: "Latest activity" }, { id: "new", label: "Newest" }, { id: "unanswered", label: "Unanswered" }];

export async function generateMetadata({ searchParams }: { searchParams: Query }): Promise<Metadata> {
  await ensureRuntime();
  const sp = await searchParams;
  const ready = (await listThreads()).filter(worthIndexing).length >= INDEX_COMMUNITY_AT;
  return {
    title: "Community: questions and discussions about open-source apps",
    description: "Ask for help, find an open-source app for a job, and read reviews from people who use them. No account needed.",
    alternates: { canonical: "/community" },
    // an almost empty forum, and its filtered copies, are not for search engines
    robots: { index: ready && !sp.topic && !sp.sort && !sp.page, follow: true },
  };
}

export default async function Community({ searchParams }: { searchParams: Query }) {
  await ensureRuntime();
  const sp = await searchParams;
  const topic = sp.topic && isTopic(sp.topic) ? sp.topic : undefined;
  const sort = SORTS.find((s) => s.id === sp.sort)?.id ?? "active";
  const [threads, reviews, hot] = await Promise.all([listThreads({ topic, sort }), latestReviews(4), trendingApps(8)]);
  const pages = Math.max(1, Math.ceil(threads.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const list = threads.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (q: { topic?: string; sort?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q.topic) p.set("topic", q.topic);
    if (q.sort && q.sort !== "active") p.set("sort", q.sort);
    if (q.page && q.page > 1) p.set("page", String(q.page));
    return `/community${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <JsonLd data={[
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Community", path: "/community" }]),
        { "@context": "https://schema.org", "@type": "CollectionPage", name: "GetFoss community", url: abs("/community"), mainEntity: { "@type": "ItemList", itemListElement: list.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: abs(threadPath(t)), name: t.title })) } },
      ]} />
      <header className="cm-head">
        <div>
          <h1>Community</h1>
          <p>Ask for help, find an open-source app for a job, or share what you use. You don’t need an account.</p>
        </div>
        <Link className="cm-new" href={`/community/new${topic ? `?topic=${topic}` : ""}`}>Start a discussion</Link>
      </header>

      {hot.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>Apps to discuss</h2><span style={{ fontSize: 13 }}>Pick one to review or discuss it</span></div>
          <div className="cm-hot">
            {hot.map((a) => (
              <Link key={a.fullName} href={`/app/${a.owner}/${a.name}#community`}>
                <AppIcon icon={a.icon} name={a.name} platform={appPlatform(a)} className="sim-ic" /><span translate="no">{appDisplayTitle(a)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="detail" style={{ marginTop: 32 }}>
        <div className="col">
          <nav className="chips o1" aria-label="Topics">
            <Link className={`chip sm${topic ? "" : " on"}`} href={href({ sort })}>All</Link>
            {TOPIC_ORDER.map((t) => <Link key={t} className={`chip sm${t === topic ? " on" : ""}`} href={href({ topic: t, sort })}>{TOPICS[t].label}</Link>)}
          </nav>
          <section className="card pad o2" aria-label="Discussions">
            <nav className="cm-sort" aria-label="Sort">
              {SORTS.map((s) => <Link key={s.id} href={href({ topic, sort: s.id })} aria-current={s.id === sort ? "page" : undefined}>{s.label}</Link>)}
            </nav>
            {list.length
              ? <ul className="cm-list">{list.map((t) => <ThreadRow key={t.id} t={t} />)}</ul>
              : <p className="cm-none">{sort === "unanswered" ? "Every discussion here has an answer." : <>Nothing here yet{topic && <> in {TOPICS[topic].label}</>}. <Link className="link" href="/community/new">Start the first discussion</Link></>}</p>}
            {pages > 1 && (
              <div className="cm-pager">
                {page > 1 ? <Link className="link" href={href({ topic, sort, page: page - 1 })}>Previous</Link> : <span />}
                <span>Page {page} of {pages}</span>
                {page < pages ? <Link className="link" href={href({ topic, sort, page: page + 1 })}>Next</Link> : <span />}
              </div>
            )}
          </section>
        </div>
        <aside className="col">
          {reviews.length > 0 && (
            <section className="card pad o3 cm-side">
              <h2 className="h2">Latest reviews</h2>
              {reviews.map((p) => <Post key={p.id} p={p} showApp />)}
            </section>
          )}
          <section className="card pad o4">
            <h2 className="h2">Before you post</h2>
            <ul className="cm-rules">
              <li>Write from your own experience, and say so if you made the app.</li>
              <li>Be kind. Criticise the software, not people.</li>
              <li>No ads, spam, piracy or adult content.</li>
              <li>Leave out personal details such as phone numbers.</li>
              <li>Found a bug? The project’s GitHub page is the quickest way to its developers.</li>
            </ul>
            <p style={{ marginTop: 12 }}><Link className="link" href="/terms#community">Full rules</Link></p>
          </section>
        </aside>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Link from "@/components/Link";
import { AppIcon } from "@/components/AppIcon";
import { JsonLd } from "@/components/JsonLd";
import { Body, By, Post, ThreadRow } from "@/components/community/Post";
import { PostActions } from "@/components/community/PostActions";
import { PostForm } from "@/components/community/PostForm";
import { ensureRuntime } from "@/lib/admin/runtime";
import { catalogGet } from "@/lib/catalog";
import { getThread, listThreads, worthIndexing } from "@/lib/community";
import { threadPath, TOPICS, type PublicPost } from "@/lib/community-shared";
import { appDisplayTitle } from "@/lib/format";
import { appPlatform } from "@/lib/icon";
import { abs, breadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
/** The id is the last part of the address; the words before it are only for reading. */
const load = cache(async (slug: string) => {
  await ensureRuntime();
  return getThread(slug.split("-").at(-1)!);
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const found = await load((await params).id);
  if (!found) return { title: "Discussion not found", robots: { index: false } };
  const { thread } = found;
  const description = thread.body.replace(/\s+/g, " ").slice(0, 200);
  return { title: thread.title, description, alternates: { canonical: threadPath(thread) }, robots: { index: worthIndexing(thread), follow: true }, openGraph: { type: "article", url: threadPath(thread), title: thread.title, description, images: ["/og.png"] } };
}

const likes = (n: number) => ({ "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: n });
const author = (p: PublicPost) => ({ "@type": p.team ? "Organization" : "Person", name: p.name });

export default async function Thread({ params }: { params: Params }) {
  const found = await load((await params).id);
  if (!found) notFound();
  const { thread, replies } = found;
  const app = thread.repo ? catalogGet(thread.repo) : undefined;
  const topic = thread.topic ?? "general";
  const more = (await listThreads({ topic })).filter((t) => t.id !== thread.id).slice(0, 5);
  const path = threadPath(thread);
  return (
    <>
      <JsonLd data={[
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Community", path: "/community" }, { name: thread.title!, path }]),
        {
          "@context": "https://schema.org", "@type": "DiscussionForumPosting", headline: thread.title, text: thread.body, url: abs(path), datePublished: thread.at,
          author: author(thread), interactionStatistic: likes(thread.votes), commentCount: replies.length,
          comment: replies.slice(0, 50).map((r) => ({ "@type": "Comment", text: r.body, datePublished: r.at, author: author(r), url: abs(`${path}#p-${r.id}`), interactionStatistic: likes(r.votes) })),
        },
      ]} />
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/community">Community</Link><span>/</span><Link href={`/community?topic=${topic}`}>{TOPICS[topic].label}</Link></nav>
      <div className="cm-head" style={{ marginTop: 12 }}><h1>{thread.title}</h1></div>
      <div className="detail">
        <div className="col">
          <article className="card pad o1">
            <header className="cm-by"><span className="cm-av" aria-hidden="true" translate="no">{[...thread.name][0]?.toUpperCase()}</span><By p={thread} /></header>
            <Body text={thread.body} />
            <PostActions id={thread.id} votes={thread.votes} team={thread.team} leaveTo="/community" />
          </article>
          <section className="card pad o2" id="replies">
            <h2 className="h2">{replies.length === 1 ? "1 reply" : `${replies.length} replies`}</h2>
            {replies.length ? replies.map((r) => <Post key={r.id} p={r} />) : <p className="cm-none">{thread.locked ? "Nobody replied." : "No replies yet. Can you help?"}</p>}
          </section>
          <section className="card pad o3">
            <h2 className="h2">{thread.locked ? "This discussion is closed" : "Reply"}</h2>
            {thread.locked ? <p>No new replies can be added.</p> : <PostForm kind="reply" thread={thread.id} />}
          </section>
        </div>
        <aside className="col">
          {app && (
            <section className="card sim o4">
              <span className="cap">About this app</span>
              <Link href={`/app/${app.owner}/${app.name}`}>
                <AppIcon icon={app.icon} name={app.name} platform={appPlatform(app)} className="sim-ic" /><span className="n"><span translate="no">{appDisplayTitle(app)}</span></span><small>View app</small>
              </Link>
            </section>
          )}
          {more.length > 0 && (
            <section className="card pad o5">
              <h2 className="h2">More in {TOPICS[topic].label}</h2>
              <ul className="cm-list">{more.map((t) => <ThreadRow key={t.id} t={t} />)}</ul>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}

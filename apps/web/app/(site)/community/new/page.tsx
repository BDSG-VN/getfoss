import type { Metadata } from "next";
import Link from "@/components/Link";
import { PostForm } from "@/components/community/PostForm";
import { REPO_RE } from "@/lib/admin/ops";
import { ensureRuntime } from "@/lib/admin/runtime";
import { isTopic } from "@/lib/community-shared";
import { trendingApps } from "@/lib/trending";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Start a discussion", robots: { index: false, follow: true }, alternates: { canonical: "/community/new" } };

export default async function NewThread({ searchParams }: { searchParams: Promise<{ topic?: string; app?: string }> }) {
  await ensureRuntime();
  const { topic, app } = await searchParams;
  const hot = await trendingApps(8);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/community">Community</Link><span>/</span><span className="cur">New discussion</span></nav>
      <div className="cm-head" style={{ marginTop: 16 }}><h1>Start a discussion</h1></div>
      <section className="card pad" style={{ marginTop: 16, maxWidth: 760 }}>
        <PostForm kind="thread" pickApp topic={topic && isTopic(topic) ? topic : undefined} repo={app && REPO_RE.test(app) ? app : undefined} suggestions={hot.map((a) => a.fullName)} />
      </section>
    </>
  );
}

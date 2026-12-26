import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/admin/auth";
import { REPO_RE } from "@/lib/admin/ops";
import { ensureRuntime } from "@/lib/admin/runtime";
import { catalogGet, isBlocked, isHidden } from "@/lib/catalog";
import { addPost, clean, deleteOwn, report, reservedName, vote, type NewPost, type Post } from "@/lib/community";
import { isTopic, LIMITS, threadPath } from "@/lib/community-shared";
import { allow, clientIp, tooMany } from "@/lib/ratelimit";
import { loadRepo } from "@/lib/repo";

export const dynamic = "force-dynamic";

const no = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const HOUR = 3_600_000;

/** App pages are kept for an hour and the sitemap until something changes: rebuild what this post shows on. */
const refresh = (p: Post) => {
  if (p.repo) revalidatePath(`/app/${p.repo}`);
  if (p.kind !== "review") revalidatePath("/sitemap.xml");
};

/** The app's name as GitHub writes it, or null when it can't be posted about. */
async function appName(repo: string): Promise<string | null> {
  if (!REPO_RE.test(repo) || isBlocked(repo) || isHidden(repo)) return null;
  const known = catalogGet(repo);
  if (known) return known.fullName;
  return loadRepo(...(repo.split("/") as [string, string])).then((r) => r.app.fullName, () => null);
}

/** Everything visitors do in the community: write, mark as helpful, report, delete their own post. */
export async function POST(req: Request) {
  // Only our own pages may post: other sites can't send JSON here without a CORS check, and this covers the rest.
  const site = req.headers.get("sec-fetch-site");
  if ((site && site !== "same-origin") || !req.headers.get("content-type")?.startsWith("application/json")) return no("Not allowed.", 403);
  if (!allow(req, "community", 40)) return tooMany();

  let b: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return no("That is too long.", 413);
    b = JSON.parse(raw);
    if (!b || typeof b !== "object") throw 0;
  } catch { return no("Something went wrong. Reload and try again."); }

  const ip = clientIp(req);
  const id = clean(b.id, 20);
  const key = clean(b.key, 64);
  await ensureRuntime();

  try {
    if (b.action === "vote") {
      const votes = await vote(id, ip);
      return votes === null ? no("This post is no longer here.", 404) : NextResponse.json({ ok: true, votes });
    }
    if (b.action === "report") {
      if (!allow(req, "community-report", 10, HOUR)) return tooMany();
      const hidden = await report(id, ip);
      if (hidden) refresh(hidden);
      return NextResponse.json({ ok: true });
    }
    if (key.length < 20) return no("Your browser blocks site storage, which posting needs.");
    if (b.action === "delete") {
      const gone = await deleteOwn(id, key);
      if (!gone) return no("Only the browser that wrote this post can delete it.", 403);
      refresh(gone);
      return NextResponse.json({ ok: true });
    }
    if (b.action !== "post") return no("Unknown action.");

    if (b.website) return NextResponse.json({ ok: true, live: false }); // hidden field: only scripts fill it in
    const team = !!(await currentAdmin());
    const kind = b.kind;
    if (kind !== "review" && kind !== "thread" && kind !== "reply") return no("Unknown kind of post.");

    const name = team ? "GetFoss team" : clean(b.name, LIMITS.name).replace(/\s+/g, " ") || "Anonymous";
    if (!team && reservedName(name)) return no("Please choose another name.");
    const body = clean(b.body, LIMITS.body);
    const min = kind === "reply" ? LIMITS.replyMin : LIMITS.bodyMin;
    if (body.length < min) return no(`Write at least ${min} characters.`);
    const post: NewPost = { kind, name, body, ...(team ? { team } : {}) };

    if (kind === "review") {
      if (team) return no("Reviews come from visitors. Sign out of the admin panel to write one as yourself.", 403);
      const rating = Number(b.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return no("Choose a rating from 1 to 5 stars.");
      post.rating = rating;
    }
    if (kind === "thread") {
      const title = clean(b.title, LIMITS.title).replace(/\s+/g, " ");
      if (title.length < LIMITS.titleMin) return no(`Write a title of at least ${LIMITS.titleMin} characters.`);
      post.title = title;
      post.topic = isTopic(String(b.topic)) ? (String(b.topic) as NewPost["topic"]) : "general";
    }
    if (kind === "reply") post.thread = clean(b.thread, 20);

    // counted only now, so a typo in the form doesn't use up the allowance
    if (!team && (!allow(req, "community-post", 6, 600_000) || !allow(req, "community-day", 25, 24 * HOUR))) return tooMany();

    const repo = clean(b.repo, 140).replace(/^https?:\/\/github\.com\//, "").replace(/\/$/, "");
    if (kind === "review" || (kind === "thread" && repo)) {
      const full = await appName(repo);
      if (!full) return no("We couldn’t find that app. Pick one from the list, or write it as owner/name.");
      post.repo = full;
    }

    const res = await addPost(post, { ip, key });
    if ("error" in res) return no(res.error, 403);
    const live = res.post.status === "live";
    if (live || kind === "review") refresh(res.post); // a review may have replaced a published one
    return NextResponse.json({ ok: true, live, id: res.post.id, path: live && kind === "thread" ? threadPath(res.post) : undefined });
  } catch (e) {
    console.error("community write failed", e instanceof Error ? e.message : e);
    return no("Couldn’t save that. Try again in a minute.", 503);
  }
}

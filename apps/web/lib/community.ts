import { createHash, createHmac, randomBytes } from "node:crypto";
import { store } from "./admin/store";
import { adsAllowedFor } from "@getfoss/shared/ads";
import { starterThreads } from "./community-starters";
import { isBlocked, isHidden } from "./catalog";
import type { Kind, PublicPost, ThreadSummary, TopicId } from "./community-shared";

/**
 * Reviews, discussions and replies. Visitors post without an account; clean posts appear at once and
 * doubtful ones are held; an admin can choose to check every post. Everything is one list in the admin store: small, and every count comes from it.
 */
export interface Post {
  id: string;
  kind: Kind;
  status: "pending" | "live" | "rejected";
  at: string;
  name: string;
  body: string;
  repo?: string; // fullName: the reviewed app, or the app a thread is about
  rating?: number;
  title?: string;
  topic?: TopicId;
  thread?: string; // replies: the thread's id
  team?: boolean;
  pinned?: boolean;
  locked?: boolean;
  /** why it was held, for the admin */
  why?: string;
  /** an admin approved it: reports no longer hide it by themselves */
  checked?: boolean;
  decidedAt?: string;
  /** hash of the random key in the writer's browser: lets them delete the post */
  own?: string;
  /** keyed hashes of IP addresses (never the address): writer, "helpful" votes, reports. Dropped after KEEP_CODES. */
  who?: string;
  up: string[];
  upOld?: number;
  reports: string[];
}

export interface CommunitySettings {
  open: boolean; // visitors may post
  review: boolean; // every post waits for an admin
  blocked: string[]; // writer codes
}

const DAY = 86_400_000;
// held posts nobody looked at go the same way as rejected ones
const KEEP_CODES = 90 * DAY, KEEP_REJECTED = 30 * DAY;
const MAX_POSTS = 20_000, MAX_WAITING = 500, HIDE_AT_REPORTS = 3;
const POSTS = "community-posts", SETTINGS = "community-settings";

// On globalThis: pages and route handlers may each load their own copy of this module.
interface State { cache?: { at: number; posts: Post[] }; queue: Promise<unknown> }
const state = ((globalThis as { __community?: State }).__community ??= { queue: Promise.resolve() });

export async function getPosts(): Promise<Post[]> {
  if (state.cache && Date.now() - state.cache.at < 5000) return state.cache.posts;
  const posts = (await store.get<Post[]>(POSTS)) ?? starterThreads();
  state.cache = { at: Date.now(), posts };
  return posts;
}

/** Public pages keep working (without posts) when the store is down. */
const safePosts = () => getPosts().catch((e) => {
  console.error("community read failed", e instanceof Error ? e.message : e);
  return [] as Post[];
});

function tidy(posts: Post[]): Post[] {
  const now = Date.now();
  return posts
    .filter((p) => p.status === "live" || now - Date.parse(p.decidedAt ?? p.at) < KEEP_REJECTED)
    .map((p) => {
      if (now - Date.parse(p.at) < KEEP_CODES || (!p.who && !p.up.length && !p.reports.length)) return p;
      const { who: _who, ...rest } = p;
      return { ...rest, upOld: (p.upOld ?? 0) + p.up.length, up: [], reports: [] };
    });
}

/** Changes the list, one change at a time. `change` gets fresh copies and may edit them; return null to leave everything as it was. */
export function update<T>(change: (posts: Post[]) => { posts: Post[]; result: T } | { posts: null; result: T }): Promise<T> {
  const run = state.queue.then(async () => {
    const { posts, result } = change(structuredClone((await store.get<Post[]>(POSTS)) ?? starterThreads()));
    if (posts) {
      const next = tidy(posts);
      await store.set(POSTS, next);
      state.cache = { at: Date.now(), posts: next };
    }
    return result;
  });
  state.queue = run.catch(() => {});
  return run;
}

export const getCommunitySettings = async (): Promise<CommunitySettings> => ({ open: true, review: false, blocked: [], ...((await store.get<Partial<CommunitySettings>>(SETTINGS)) ?? {}) });
export const saveCommunitySettings = (s: CommunitySettings) => store.set(SETTINGS, s);

const secret = () => process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "getfoss";
export const ipCode = (ip: string) => createHmac("sha256", secret()).update(`community|${ip}`).digest("hex").slice(0, 16);
export const ownCode = (key: string) => createHash("sha256").update(key).digest("hex").slice(0, 24);

/** Zero-width and control characters out, long runs of blank lines shortened. */
export const clean = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);

const SPAM = /\b(viagra|cialis|crypto|bitcoin|forex|loan|escort|betting|whats ?app|telegram|earn money|work from home|seo service|backlinks?)\b/i;
const ABUSE = /\b(fuck\w*|shit\w*|bitch\w*|cunt\w*|nigg\w+|fag\w*|retard\w*|kys|kill yourself)\b/i;
const RESERVED = /get\s*foss|admin|moderator|official|staff/i;

/** Why a post should not go live without a look, or undefined when nothing stands out. */
export function doubt(p: { name: string; title?: string; body: string }): string | undefined {
  const text = `${p.name} ${p.title ?? ""} ${p.body}`;
  if (/https?:|www\.|\b[\w-]+\.(com|net|org|xyz|top|ru|cn|io|me|shop|site|online|link)\b/i.test(text)) return "Has a link";
  if (/[\w.+-]+@[\w-]+\.\w+|\+?\d[\d\s()-]{8,}\d/.test(text)) return "May have contact details";
  if (ABUSE.test(text)) return "Rude language";
  if (SPAM.test(text)) return "Looks like spam";
  if (!adsAllowedFor(text)) return "Topic not allowed beside ads";
  const letters = text.replace(/[^\p{L}]/gu, "");
  if (letters.length > 20 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) return "All capitals";
  if (/(.)\1{7,}/u.test(text)) return "Repeated characters";
}
export const reservedName = (name: string) => RESERVED.test(name);

export type NewPost = Pick<Post, "kind" | "name" | "body"> & Partial<Pick<Post, "repo" | "rating" | "title" | "topic" | "thread" | "team">>;

export async function addPost(input: NewPost, by: { ip: string; key: string }): Promise<{ post: Post } | { error: string }> {
  const settings = await getCommunitySettings();
  const who = ipCode(by.ip), own = ownCode(by.key);
  if (!input.team) {
    if (!settings.open) return { error: "Posting is closed for now." };
    if (settings.blocked.includes(who)) return { error: "You can’t post here." };
  }
  const why = input.team ? undefined : doubt(input);
  const live = input.team || (!settings.review && !why);
  const post: Post = {
    ...input, id: randomBytes(5).toString("hex"), at: new Date().toISOString(), status: live ? "live" : "pending",
    ...(why ? { why } : {}), own, ...(input.team ? { checked: true } : { who }), up: [], reports: [],
  };
  return update<{ post: Post } | { error: string }>((posts) => {
    if (input.kind === "reply") {
      const t = posts.find((p) => p.id === input.thread && p.kind === "thread" && p.status === "live");
      if (!t) return { posts: null, result: { error: "This discussion is no longer here." } };
      if (t.locked && !input.team) return { posts: null, result: { error: "This discussion is closed." } };
    }
    if (!input.team) {
      if (posts.length >= MAX_POSTS || posts.filter((p) => p.status === "pending").length >= MAX_WAITING)
        return { posts: null, result: { error: "Too many posts are waiting for review. Try again later." } };
      if (posts.some((p) => (p.own === own || p.who === who) && p.body === input.body && p.repo === input.repo && p.thread === input.thread && p.rating === input.rating))
        return { posts: null, result: { error: "You already posted this." } };
    }
    // one review per person and app: a new one replaces the old
    const rest = input.kind === "review" ? posts.filter((p) => !(p.kind === "review" && p.own === own && p.repo?.toLowerCase() === input.repo?.toLowerCase())) : posts;
    return { posts: [...rest, post], result: { post } };
  });
}

/** Takes a post out. A thread takes its replies with it. */
export const without = (posts: Post[], id: string) => posts.filter((p) => p.id !== id && p.thread !== id);

/** The writer deletes their own post. A thread others answered stays, emptied, so their replies keep a place. */
export const deleteOwn = (id: string, key: string) =>
  update<Post | null>((posts) => {
    const p = posts.find((x) => x.id === id && x.own === ownCode(key));
    if (!p) return { posts: null, result: null };
    const before = { ...p };
    if (p.kind === "thread" && posts.some((x) => x.thread === id && x.status === "live")) {
      Object.assign(p, { name: "Deleted", title: "Deleted discussion", body: "The writer deleted this post.", locked: true });
      delete p.own;
      delete p.who;
      return { posts, result: before };
    }
    return { posts: without(posts, id), result: before };
  });

export const vote = (id: string, ip: string) =>
  update<number | null>((posts) => {
    const p = posts.find((x) => x.id === id && x.status === "live");
    if (!p) return { posts: null, result: null };
    const code = ipCode(ip);
    if (p.up.includes(code) || p.who === code || p.up.length >= 2000) return { posts: null, result: votesOf(p) };
    p.up.push(code);
    return { posts, result: votesOf(p) };
  });

/** Enough reports from different people hide a post until an admin looks, unless one already approved it. */
export const report = (id: string, ip: string) =>
  update<Post | null>((posts) => {
    const p = posts.find((x) => x.id === id && x.status === "live");
    const code = ipCode(ip);
    if (!p || p.team || p.reports.includes(code) || p.reports.length >= 50) return { posts: null, result: null };
    p.reports.push(code);
    const hide = !p.checked && p.reports.length >= HIDE_AT_REPORTS;
    if (hide) { p.status = "pending"; p.why = `Reported by ${p.reports.length} people`; }
    return { posts, result: hide ? p : null };
  });

/* ───────── reading, for public pages. Call ensureRuntime() first: posts about hidden and blocked apps are left out. ───────── */

export const votesOf = (p: Post) => p.up.length + (p.upOld ?? 0);

const toPublic = (p: Post): PublicPost => ({
  id: p.id, kind: p.kind, name: p.name, body: p.body, at: p.at, votes: votesOf(p),
  ...(p.team ? { team: true } : {}), ...(p.rating ? { rating: p.rating } : {}), ...(p.title ? { title: p.title } : {}), ...(p.topic ? { topic: p.topic } : {}),
  ...(p.repo ? { repo: p.repo } : {}), ...(p.pinned ? { pinned: true } : {}), ...(p.locked ? { locked: true } : {}),
});
const shown = (p: Post) => p.status === "live" && (!p.repo || (!isBlocked(p.repo) && !isHidden(p.repo)));
const newest = (a: { at: string }, b: { at: string }) => b.at.localeCompare(a.at);

function summaries(posts: Post[]): ThreadSummary[] {
  const replies = new Map<string, { n: number; last: string }>();
  for (const p of posts) {
    if (p.kind !== "reply" || p.status !== "live") continue;
    const r = replies.get(p.thread!) ?? { n: 0, last: "" };
    replies.set(p.thread!, { n: r.n + 1, last: p.at > r.last ? p.at : r.last });
  }
  return posts.filter((p) => p.kind === "thread" && shown(p)).map((p) => {
    const r = replies.get(p.id);
    return { ...toPublic(p), replies: r?.n ?? 0, last: r && r.last > p.at ? r.last : p.at };
  });
}

export type Sort = "active" | "new" | "unanswered";
export async function listThreads({ topic, repo, sort = "active" }: { topic?: TopicId; repo?: string; sort?: Sort } = {}): Promise<ThreadSummary[]> {
  const list = summaries(await safePosts())
    .filter((t) => (!topic || t.topic === topic) && (!repo || t.repo?.toLowerCase() === repo.toLowerCase()) && (sort !== "unanswered" || !t.replies));
  return list.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (sort === "active" ? b.last.localeCompare(a.last) : newest(a, b)));
}

export async function getThread(id: string): Promise<{ thread: ThreadSummary; replies: PublicPost[] } | null> {
  const posts = await safePosts();
  const thread = summaries(posts).find((t) => t.id === id);
  if (!thread) return null;
  return { thread, replies: posts.filter((p) => p.kind === "reply" && p.thread === id && p.status === "live").map(toPublic).sort((a, b) => a.at.localeCompare(b.at)) };
}

export interface ReviewSummary { count: number; average: number; stars: [number, number, number, number, number]; reviews: PublicPost[] }
export async function getReviews(repo: string): Promise<ReviewSummary> {
  const reviews = (await safePosts())
    .filter((p) => p.kind === "review" && shown(p) && p.repo?.toLowerCase() === repo.toLowerCase())
    .map(toPublic).sort((a, b) => b.votes - a.votes || newest(a, b));
  const stars: ReviewSummary["stars"] = [0, 0, 0, 0, 0];
  for (const r of reviews) stars[r.rating! - 1]++;
  const sum = reviews.reduce((n, r) => n + r.rating!, 0);
  return { count: reviews.length, average: reviews.length ? sum / reviews.length : 0, stars, reviews };
}

export const latestReviews = async (n: number): Promise<PublicPost[]> =>
  (await safePosts()).filter((p) => p.kind === "review" && shown(p)).map(toPublic).sort(newest).slice(0, n);

/** Posts per app (lowercase owner/repo) in the last `days` days. */
export async function activeApps(days: number): Promise<Map<string, number>> {
  const since = new Date(Date.now() - days * DAY).toISOString();
  const posts = await safePosts();
  const about = new Map(posts.filter((p) => p.kind === "thread" && p.repo).map((p) => [p.id, p.repo!]));
  const out = new Map<string, number>();
  for (const p of posts) {
    const repo = (p.repo ?? about.get(p.thread ?? ""))?.toLowerCase();
    if (repo && p.status === "live" && p.at > since) out.set(repo, (out.get(repo) ?? 0) + 1);
  }
  return out;
}

/** Search engines only get discussions with something to read: a real question or post that somebody answered. */
export const worthIndexing = (t: ThreadSummary) => t.replies > 0 && t.body.length >= 120;
export const INDEX_COMMUNITY_AT = 5;
/** This many reviews with some substance make an app page worth indexing even without our own write-up. */
export const REVIEWS_TO_INDEX = 3;

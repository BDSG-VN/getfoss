/** What the community pages and their forms share. No server code here: the browser loads this file. */
export const TOPICS = {
  apps: { label: "Apps", hint: "Talk about one app: tips, problems, opinions" },
  help: { label: "Help", hint: "Installing, updating or fixing something" },
  alternatives: { label: "Find an app", hint: "Ask for an open-source app that does a job" },
  showcase: { label: "Show your app", hint: "Share an open-source project you work on" },
  general: { label: "General", hint: "Open source, privacy and GetFoss itself" },
} as const;
export type TopicId = keyof typeof TOPICS;
export const TOPIC_ORDER = Object.keys(TOPICS) as TopicId[];
export const isTopic = (v: string): v is TopicId => Object.hasOwn(TOPICS, v);

export const LIMITS = { name: 40, titleMin: 8, title: 120, bodyMin: 20, replyMin: 2, body: 3000 };

export type Kind = "review" | "thread" | "reply";

/** A post as visitors see it. */
export interface PublicPost {
  id: string;
  kind: Kind;
  name: string;
  body: string;
  at: string;
  votes: number;
  /** written by a signed-in admin */
  team?: boolean;
  rating?: number;
  title?: string;
  topic?: TopicId;
  repo?: string;
  pinned?: boolean;
  locked?: boolean;
}

export interface ThreadSummary extends PublicPost { replies: number; last: string }

export const threadPath = (t: { id: string; title?: string }) => {
  const slug = (t.title ?? "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return `/community/${slug ? `${slug}-` : ""}${t.id}`;
};

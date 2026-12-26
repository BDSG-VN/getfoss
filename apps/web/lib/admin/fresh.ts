import type { App } from "../github";

/**
 * Apps added by hand are stored as they were that day, so lists showed old licenses, stars and versions.
 * This lays today's facts over them, asked for every six hours and kept in memory only.
 */
const EVERY = 6 * 3_600_000;
const WAIT = 5000;
const facts = new Map<string, App>();
let at = 0;
let running: Promise<void> | null = null;

async function ask(extras: App[]) {
  // imported here: github.ts and this file would otherwise load each other
  const [{ reposBatch }, { downloadsOf, getLatestRelease, getRepo }, { githubToken }] = await Promise.all([import("../graphql"), import("../github"), import("../auth")]);
  if (await githubToken()) {
    for (const [k, v] of await reposBatch(extras.map((a) => a.fullName))) facts.set(k, v.app);
    return;
  }
  // without a token GitHub allows few requests: only apps that miss something lists show
  for (const a of extras.filter((x) => !x.license || !x.version).slice(0, 10)) {
    const now = await getRepo(a.owner, a.name).catch(() => null);
    if (!now) continue;
    const release = await getLatestRelease(a.owner, a.name, 3600, true, true, true).catch(() => null);
    facts.set(a.fullName.toLowerCase(), { ...now, version: release?.tag, downloads: downloadsOf(release) });
  }
}

export async function freshExtras(extras: App[]): Promise<App[]> {
  if (!extras.length) return extras;
  if (Date.now() - at > EVERY || (at && extras.some((a) => !a.license && !facts.has(a.fullName.toLowerCase())) && Date.now() - at > 600_000)) {
    const first = !at;
    at = Date.now();
    running = ask(extras).catch((e) => console.error("refreshing added apps failed", e instanceof Error ? e.message : e)).finally(() => { running = null; });
    // the first pages built after a start should already be right, but never wait long for GitHub
    if (first) await Promise.race([running, new Promise((r) => setTimeout(r, WAIT))]);
  } else if (running && !facts.size) await Promise.race([running, new Promise((r) => setTimeout(r, WAIT))]);
  return extras.map((a) => {
    const now = facts.get(a.fullName.toLowerCase());
    if (!now) return a;
    const files = Object.keys(now.downloads ?? {}).length ? { ...(a.downloads?.web ? { web: a.downloads.web } : {}), ...now.downloads } : a.downloads;
    return { ...a, stars: now.stars, forks: now.forks, license: now.license || a.license, pushedAt: now.pushedAt, language: now.language ?? a.language, version: now.version ?? a.version, downloads: files };
  });
}

import { loadDays, sumRec } from "./admin/stats";
import { catalogAll, catalogFeatured, catalogOwn, isOwn, pickReady } from "./catalog";
import { activeApps } from "./community";
import type { App } from "./github";

let views: { at: number; rows: Map<string, number> } | null = null;

/** Apps to talk about: opened most on GetFoss this week, with community posts counting extra. Our own apps come first and editor's picks fill the gaps. Call ensureRuntime() first. */
export async function trendingApps(n = 8): Promise<App[]> {
  if (!views || Date.now() - views.at > 600_000) {
    const rows = new Map<string, number>();
    for (const [k, v] of sumRec((await loadDays(7)).map((x) => x.d), "apps")) rows.set(k.toLowerCase(), (rows.get(k.toLowerCase()) ?? 0) + v);
    views = { at: Date.now(), rows };
  }
  const posts = await activeApps(14);
  const score = (a: App) => (views!.rows.get(a.fullName.toLowerCase()) ?? 0) + 5 * (posts.get(a.fullName.toLowerCase()) ?? 0);
  const hot = catalogAll().filter((a) => !isOwn(a) && pickReady(a) && score(a) > 0).sort((a, b) => score(b) - score(a));
  const top = [...catalogOwn(), ...hot].slice(0, n);
  const have = new Set(top.map((a) => a.fullName));
  return [...top, ...catalogFeatured(n).filter((a) => !have.has(a.fullName))].slice(0, n);
}

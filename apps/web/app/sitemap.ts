import { ensureRuntime } from "@/lib/admin/runtime";
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { catalogAll, catalogDate } from "@/lib/catalog";
import { PLATFORM_ORDER } from "@/lib/platforms";
import { CATEGORY_ORDER } from "@/lib/categories";
import { CATEGORY_GUIDES } from "@/lib/category-guides";
import { GUIDES } from "@/lib/guides";
import { INDEX_COMMUNITY_AT, listThreads, worthIndexing } from "@/lib/community";
import { threadPath } from "@/lib/community-shared";
import { writeupOf } from "@/lib/writeups";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureRuntime();
  const built = new Date(catalogDate || Date.now());
  const u = (p: string) => `${SITE.url}${p}`;
  // the same rule as the community pages' robots tags
  const threads = (await listThreads()).filter(worthIndexing);
  return [
    { url: u("/"), lastModified: built, changeFrequency: "daily", priority: 1 },
    ...PLATFORM_ORDER.map((id) => ({ url: u(`/platform/${id}`), lastModified: built, changeFrequency: "daily" as const, priority: 0.9 })),
    ...CATEGORY_ORDER.filter((id) => CATEGORY_GUIDES[id]).map((id) => ({ url: u(`/category/${id}`), lastModified: built, changeFrequency: "daily" as const, priority: 0.8 })),
    ...["/command-line", "/agent-skills"].map((p) => ({ url: u(p), lastModified: built, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: u("/categories"), lastModified: built, changeFrequency: "weekly", priority: 0.7 },
    { url: u("/get-app"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/submit"), changeFrequency: "monthly", priority: 0.5 },
    { url: u("/guides"), changeFrequency: "weekly", priority: 0.7 },
    ...GUIDES.map((g) => ({ url: u(`/guides/${g.slug}`), lastModified: new Date(g.updated), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...(threads.length >= INDEX_COMMUNITY_AT ? [{ url: u("/community"), lastModified: new Date(threads[0].last), changeFrequency: "daily" as const, priority: 0.6 }] : []),
    ...threads.map((t) => ({ url: u(threadPath(t)), lastModified: new Date(t.last), changeFrequency: "weekly" as const, priority: 0.5 })),
    { url: u("/sponsor"), changeFrequency: "monthly", priority: 0.4 },
    { url: u("/about"), changeFrequency: "monthly", priority: 0.4 },
    { url: u("/contact"), changeFrequency: "yearly", priority: 0.3 },
    { url: u("/refund"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/terms"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    // the same rule as the app page's robots tag: only apps with our own write-up
    ...catalogAll()
      .filter((a) => writeupOf(a.fullName))
      .map((a) => ({
      url: u(`/app/${a.owner}/${a.name}`),
      lastModified: new Date(a.pushedAt || built),
      changeFrequency: "weekly" as const,
      priority: a.stars > 10000 ? 0.8 : 0.6,
    })),
  ];
}

import { AdSense } from "@/components/AdSense";
import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { itemListSchema } from "@/lib/seo";
import { Hero, type Slide } from "@/components/Hero";
import { Grid } from "@/components/AppTile";
import type { App } from "@/lib/github";
import { Advice } from "@/components/Advice";
import { GUIDES } from "@/lib/guides";
import { catalogFeatured, catalogPlatform, catalogSponsored } from "@/lib/catalog";
import { appsLabel, PLATFORMS, PLATFORM_ORDER, type PlatformId } from "@/lib/platforms";

export const revalidate = 3600; // admin changes show up at once: the admin actions revalidate

export const metadata: Metadata = { title: { absolute: "GetFoss: free and open-source apps" }, alternates: { canonical: "/" } };

const slides: Slide[] = [
  { over: "OpenWidget AI", title: "Build your own widgets: describe one and the AI makes it", cta: "Get OpenWidget AI", href: "/app/nitheeshdr/openwidget-ai", bg: "linear-gradient(135deg,#F3F8FF,#CFE2FF)", light: true, blue: true, img: "https://raw.githubusercontent.com/nitheeshdr/openwidget-ai/HEAD/brand/app-icon.svg", tags: ["Android", "No login", "Free templates", "Open source"] },
  { over: "Welcome", title: "GetFoss: free and open-source apps, for every device you own", cta: "Start exploring", href: "/platform/android", bg: "linear-gradient(135deg,#1453B8,#3F8CFF)" },
  { over: "Now on mobile", title: "GetFoss is now on Android: download, install and update apps from your phone", cta: "Get the app", href: "/get-app?download=1", bg: "linear-gradient(135deg,#0061E0,var(--accent))", logo: true },
  { over: "From the GetFoss team · Naazhi", title: "Your personal workspace for notes, tasks and journal", cta: "Get Naazhi", href: "/app/Setups-Works/Naazhi", bg: "linear-gradient(135deg,#FBF4E4,#DDEBDD)", light: true, img: "/naazhi.png", tags: ["Notes", "Tasks", "Journal", "Open source"], connect: { label: "Connects with Google Workspace", items: ["Gmail", "Calendar", "Drive"] } },
  { over: "Linux", title: "The best open-source desktop apps for Linux", cta: "Browse Linux", href: "/platform/linux", bg: "linear-gradient(160deg,#3A2430,#8A3A2E 60%,#D9783A)" },
  { over: "Android", title: "Replace your closed-source apps with FOSS alternatives", cta: "Browse Android", href: "/platform/android", bg: "linear-gradient(135deg,#2F7D32,#66B53F)" },
  { over: "Self-hosted", title: "Run your own services: web apps you can host anywhere", cta: "Browse web apps", href: "/platform/web", bg: "linear-gradient(135deg,#5B2A9E,#A45BE0)" },
];

const load = (id: PlatformId): App[] => catalogPlatform(id, 8);

export default async function Home() {
  await ensureRuntime();
  const lists = await Promise.all(PLATFORM_ORDER.map(load));
  const picks = catalogFeatured(8);
  const sponsored = catalogSponsored(4);
  return (
    <>
      <JsonLd data={itemListSchema("Featured open-source apps", lists.flat(), "/")} />
      <AdSense />
      <Hero slides={slides} />
      {sponsored.length > 0 && (
        <section className="sec" id="sponsored">
          <div className="sec-h"><h2>Sponsored</h2><span style={{ fontSize: 13 }}>Paid placements, clearly labelled</span></div>
          <Grid apps={sponsored} />
        </section>
      )}
      {picks.length > 0 && (
        <section className="sec" id="picks">
          <div className="sec-h"><h2>Editor’s picks</h2><Link className="link" href="/community">Reviews and discussions</Link></div>
          <Grid apps={picks} />
        </section>
      )}
      {PLATFORM_ORDER.map((id, k) => (
        <section className="sec" key={id} id={id}>
          <div className="sec-h">
            <h2>{PLATFORMS[id].label}</h2>
            <Link className="link" href={`/platform/${id}`}>All {appsLabel(id)}</Link>
          </div>
          <Grid apps={lists[k]} platform={id} />
        </section>
      ))}
      <section className="sec" id="guides">
        <div className="sec-h"><h2>Guides</h2><Link className="link" href="/guides">All guides</Link></div>
        <div className="contact-grid" style={{ marginTop: 0 }}>
          {GUIDES.slice(0, 6).map((g) => <Link key={g.slug} className="card pad" href={`/guides/${g.slug}`}><b>{g.title}</b><span>{g.description}</span></Link>)}
        </div>
      </section>
      <Advice
        title="Finding a good open-source app"
        points={[
          { h: "What GetFoss does", p: "GetFoss lists free, open-source apps and links to the files their developers publish on GitHub. We host no installers and change no files. The catalog is refreshed every day, so versions and dates follow each project’s own releases." },
          { h: "Before you install", p: "Look at three things on an app’s page: when the code last changed, which license it has, and whether the download has a checksum. A project with recent work and a clear license is more likely to be there next year. Many stars show interest, not safety." },
          { h: "Switching from a paid app", p: "Use the new app next to the old one for a week and move a small part of your data first. Check that you can export everything again. If one feature is missing, ask in the community: another project may have it." },
          { h: "Where our text comes from", p: "App overviews and guides are written for GetFoss, and each shows when it was last reviewed. Reviews come from visitors, and posts by our team are marked “Team”. Paid placements are always marked “Sponsored”." },
        ]}
        apps={picks}
      />
    </>
  );
}

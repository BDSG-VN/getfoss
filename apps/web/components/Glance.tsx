import Link from "@/components/Link";
import {LocalizedAppTitle} from "./LocalizedCatalog";
import { categoriesOf } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/categories";
import { ago, appDisplayTitle, bytes, compact } from "@/lib/format";
import type { App } from "@/lib/github";
import { PLATFORMS, type PlatformId } from "@/lib/platforms";

/** What a license lets you do, in one sentence. */
function licenseMeans(id: string): string | undefined {
  if (/^AGPL/i.test(id)) return "You may use, change and share it. Anyone who shares a changed version, or runs one as an online service, has to offer its source code too.";
  if (/^L?GPL/i.test(id)) return "You may use, change and share it. Anyone who shares a changed version has to share its source code too.";
  if (/^MPL/i.test(id)) return "You may use, change and share it. Changes to its own files stay open source, even inside a larger closed product.";
  if (/^(MIT|Apache|BSD|ISC|Unlicense|0BSD|Zlib|CC0)/i.test(id)) return "You may use, change and share it, also in commercial products, with few conditions.";
}

const DAY = 86_400_000;
function upkeep(app: App, released?: string): string {
  if(!app.pushedAt || !Number.isFinite(Date.parse(app.pushedAt))) return "Last code change not verified.";
  const days = (Date.now() - Date.parse(app.pushedAt)) / DAY;
  const last = ago(app.pushedAt).toLowerCase();
  const rel = released ? ` The newest release came out ${ago(released).toLowerCase()}.` : "";
  if (days < 45) return `Actively worked on: the code last changed ${last}.${rel}`;
  if (days < 365) return `The code last changed ${last}.${rel}`;
  return `The code last changed ${last}, so check for open security issues before relying on it.${rel}`;
}

const STEPS: Record<PlatformId, string> = {
  android: "Open the downloaded APK on your phone. Android asks once whether your browser may install apps: allow it, then install.",
  ios: "An IPA file can’t be opened directly on an iPhone. It needs a sideloading tool, or the project’s App Store page if it has one.",
  windows: "Run the downloaded file. If Windows says the publisher is unknown, check that the file came from this project before you continue.",
  macos: "Open the downloaded file and move the app to Applications. If macOS blocks it, allow it under System Settings, Privacy & Security.",
  linux: "For an AppImage, make the file executable and run it. Install .deb and .rpm files with your package manager.",
  web: "Open it in your browser, or follow the project’s instructions to run it on your own server.",
};

const plats = (a: App) => (Object.keys(a.downloads ?? {}) as PlatformId[]).filter((p) => PLATFORMS[p]).map((p) => PLATFORMS[p].label);

/** Worked out from the app's own data, with no text taken from the project. Shown on every app page. */
export function Glance({ app, platforms, version, released, others, steps }: { app: App; platforms: PlatformId[]; version?: string; released?: string; others: App[]; steps: boolean }) {
  const cats = categoriesOf(app).filter((c) => c !== "other").map((c) => CATEGORIES[c].label);
  const sizes = platforms.flatMap((p) => { const d = app.downloads?.[p]; return d?.file && d.size ? [`${PLATFORMS[p].label} ${bytes(d.size)}`] : []; });
  const means = licenseMeans(app.license);
  const rows = [app, ...others.slice(0, 3)];
  return (
    <section className="card pad o3 about" id="glance">
      <h2 className="h2"><LocalizedAppTitle title={appDisplayTitle(app)} repo={app.fullName} /> at a glance</h2>
      <dl className="gl">
        {cats.length > 0 && <><dt>Used for</dt><dd>{cats.join(", ")}</dd></>}
        <dt>Upkeep</dt><dd>{upkeep(app, released)}</dd>
        {means && <><dt>License</dt><dd>{app.license}. {means}</dd></>}
        {sizes.length > 0 && <><dt>Download size</dt><dd>{sizes.join(", ")}{version && ` (version ${version})`}</dd></>}
      </dl>
      {steps && platforms.length > 0 && (
        <>
          <h3>Installing it</h3>
          <ul>{platforms.map((p) => <li key={p}><b>{PLATFORMS[p].label}:</b> {STEPS[p]}</li>)}</ul>
        </>
      )}
      {others.length > 0 && (
        <>
          <h3>Next to similar apps</h3>
          <div className="gl-t"><table>
            <thead><tr><th>App</th><th>Stars</th><th>License</th><th>Last change</th><th>Platforms</th></tr></thead>
            <tbody>{rows.map((a, i) => (
              <tr key={a.fullName}><th scope="row" translate="no">{i ? <Link className="link" href={`/app/${a.owner}/${a.name}`}><LocalizedAppTitle title={appDisplayTitle(a)} repo={a.fullName} /></Link> : <LocalizedAppTitle title={appDisplayTitle(a)} repo={a.fullName} />}</th><td>{a.stars>0?compact(a.stars):"—"}</td><td translate="no">{a.license || "None found"}</td><td>{ago(a.pushedAt)}</td><td>{plats(a).join(", ") || "Source code"}</td></tr>
            ))}</tbody>
          </table></div>
        </>
      )}
      <p className="src">Figures use the recorded publisher metadata; check GitHub for current values.</p>
    </section>
  );
}

import Link from "next/link";
import { removeWriteup } from "../../actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { WriteupForm } from "@/components/admin/WriteupForm";
import { draftFor } from "@/lib/admin/facts";
import { ensureRuntime, runtime } from "@/lib/admin/runtime";
import { loadDays, sumRec } from "@/lib/admin/stats";
import { adsAllowed } from "@/lib/ads";
import { catalogAll, catalogGet } from "@/lib/catalog";
import { compact } from "@/lib/format";
import { writeupOf } from "@/lib/writeups";

export const metadata = { title: "Write-ups" };
export const dynamic = "force-dynamic";

export default async function Writeups({ searchParams }: { searchParams: Promise<{ app?: string }> }) {
  await ensureRuntime();
  const { app: wanted } = await searchParams;
  const app = wanted ? catalogGet(wanted) : undefined;
  if (app) {
    const w = writeupOf(app.fullName);
    const d = await draftFor(app);
    const values = w ? { about: w.about.join("\n\n"), features: w.features.join("\n"), who: w.who, setup: w.setup.join("\n"), compare: w.compare } : d;
    return (
      <>
        <h1 className="adm-h1">{app.name} <span>{w ? `reviewed ${w.reviewed}` : "no write-up yet"}</span></h1>
        <p className="adm-hint" style={{ margin: 0 }}><Link className="link" href="/admin/writeups">All write-ups</Link> · <Link className="link" href={`/app/${app.fullName}`} target="_blank">App page</Link> · <Link className="link" href={app.url} target="_blank" rel="noreferrer">README</Link></p>
        <div className="adm-cols">
          <section className="card pad"><WriteupForm key={app.fullName} app={app.fullName} values={{ about: values.about, features: values.features, who: values.who, setup: values.setup, compare: values.compare }} /></section>
          <section className="card pad">
            <h2 className="h2">Facts</h2>
            <ul className="adm-facts">{d.facts.map((f) => <li key={f}>{f}</li>)}</ul>
            {d.intro.length > 0 && <><h2 className="h2" style={{ margin: "20px 0 4px" }}>What the project says</h2><p className="adm-hint">For reading, not for copying: publishing stops when README sentences are left in.</p>{d.intro.map((t) => <p key={t} style={{ marginTop: 10 }}>{t}</p>)}</>}
          </section>
        </div>
      </>
    );
  }

  const views = new Map(sumRec((await loadDays(30)).map((x) => x.d), "apps").map(([k, v]) => [k.toLowerCase(), v]));
  const seen = (n: string) => views.get(n.toLowerCase()) ?? 0;
  const all = catalogAll();
  const todo = all.filter((a) => a.license && !writeupOf(a.fullName) && adsAllowed(a)).sort((a, b) => seen(b.fullName) - seen(a.fullName) || b.stars - a.stars);
  const mine = Object.keys(runtime().writeups).sort();
  return (
    <>
      <h1 className="adm-h1">Write-ups <span>{all.filter((a) => writeupOf(a.fullName)).length} apps have one</span></h1>
      <p className="adm-hint" style={{ margin: 0 }}>Only apps with our own write-up are indexed by search engines and carry ads. These are the apps visitors open most that have none. Each form starts with facts collected from the project; the sentences have to be yours.</p>
      {mine.length > 0 && (
        <section className="card adm-table">
          {mine.map((n) => (
            <div className="adm-row" key={n}>
              <div className="adm-main-cell"><Link className="adm-name" href={`/admin/writeups?app=${n}`}>{n}</Link><span className="adm-sub">Written here · reviewed {runtime().writeups[n].reviewed}</span></div>
              <form action={removeWriteup} className="adm-acts"><input type="hidden" name="app" value={n} /><ConfirmButton name="remove" value="1" ask="Remove this write-up? The page leaves search results and stops showing ads.">Remove</ConfirmButton></form>
            </div>
          ))}
        </section>
      )}
      <section className="card adm-table">
        {todo.slice(0, 40).map((a) => (
          <div className="adm-row" key={a.fullName}>
            <div className="adm-main-cell"><span className="adm-name">{a.fullName}</span><span className="adm-sub">{seen(a.fullName)} views in 30 days · ★ {compact(a.stars)}</span></div>
            <div className="adm-acts"><Link className="btn-2" href={`/admin/writeups?app=${a.fullName}`}>Write</Link></div>
          </div>
        ))}
      </section>
    </>
  );
}

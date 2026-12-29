import Link from "@/components/Link";
import { GUIDES } from "@/lib/guides";
import type { App } from "@/lib/github";
import { appDisplayTitle } from "@/lib/format";
import { writeupOf } from "@/lib/writeups";

/** Our own advice under a list of apps, with links to the overviews and guides we wrote about them. */
export function Advice({ title, points, apps = [], guides = [], children }: { title: string; points?: { h: string; p: string }[]; apps?: App[]; guides?: string[]; children?: React.ReactNode }) {
  const known = apps.filter((a) => writeupOf(a.fullName)).slice(0, 6);
  const read = guides.map((s) => GUIDES.find((g) => g.slug === s)).filter((g) => !!g);
  return (
    <section className="prose guide">
      <h2>{title}</h2>
      {children}
      {points?.map((x) => <div key={x.h}><h3>{x.h}</h3><p>{x.p}</p></div>)}
      {known.length > 0 && (
        <>
          <h2>Overviews we have written</h2>
          <ul>{known.map((a) => <li key={a.fullName}><Link href={`/app/${a.owner}/${a.name}`} translate="no">{appDisplayTitle(a)}</Link>: {writeupOf(a.fullName)!.who}</li>)}</ul>
        </>
      )}
      {read.length > 0 && (
        <>
          <h2>Read next</h2>
          <ul>{read.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.title}</Link></li>)}</ul>
        </>
      )}
    </section>
  );
}

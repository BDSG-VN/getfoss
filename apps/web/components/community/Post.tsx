import Link from "@/components/Link";
import { AppIcon } from "@/components/AppIcon";
import { catalogGet } from "@/lib/catalog";
import { appPlatform } from "@/lib/icon";
import { TOPICS, threadPath, type PublicPost, type ThreadSummary } from "@/lib/community-shared";
import { ago, appTitle } from "@/lib/format";
import { PostActions } from "./PostActions";
import { Stars } from "./Stars";

/** Visitors' text: plain, with its line breaks. Web addresses become links that pass no ranking. */
export function Body({ text }: { text: string }) {
  return (
    <div className="cm-body">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>
          {para.split(/(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])/).map((bit, k) =>
            k % 2 ? <a key={k} className="link" href={bit} target="_blank" rel="ugc nofollow noopener noreferrer" translate="no">{bit}</a> : bit)}
        </p>
      ))}
    </div>
  );
}

export const By = ({ p }: { p: PublicPost }) => (
  <><b translate="no">{p.name}</b>{p.team && <span className="pill ok">Team</span>}<time dateTime={p.at}>{ago(p.at)}</time></>
);

export function Post({ p, showApp }: { p: PublicPost; showApp?: boolean }) {
  return (
    <article className="cm-post" id={`p-${p.id}`}>
      <header>
        <span className="cm-av" aria-hidden="true" translate="no">{[...p.name][0]?.toUpperCase()}</span>
        <By p={p} />
        {p.rating && <Stars value={p.rating} />}
      </header>
      {showApp && p.repo && <p className="cm-on">On <Link className="link" href={`/app/${p.repo}#community`} translate="no">{appTitle(p.repo.split("/")[1])}</Link></p>}
      <Body text={p.body} />
      <PostActions id={p.id} votes={p.votes} team={p.team} />
    </article>
  );
}

export function ThreadRow({ t, showApp = true }: { t: ThreadSummary; showApp?: boolean }) {
  const app = showApp && t.repo ? catalogGet(t.repo) : undefined;
  return (
    <li className="cm-row">
      {app
        ? <AppIcon icon={app.icon} name={app.name} platform={appPlatform(app)} className="sim-ic" />
        : <span className="cm-av" aria-hidden="true" translate="no">{[...t.name][0]?.toUpperCase()}</span>}
      <div>
        <Link href={threadPath(t)}>{t.title}</Link>
        <p>
          {t.pinned && <span className="pill">Pinned</span>}
          {t.locked && <span className="pill">Closed</span>}
          {showApp && t.repo ? <span translate="no">{appTitle(t.repo.split("/")[1])}</span> : <span>{TOPICS[t.topic ?? "general"].label}</span>}
          <span>by <span translate="no">{t.name}</span></span>
          <time dateTime={t.last}>{ago(t.last)}</time>
        </p>
      </div>
      <span className="cm-n"><b>{t.replies}</b>{t.replies === 1 ? "reply" : "replies"}</span>
    </li>
  );
}

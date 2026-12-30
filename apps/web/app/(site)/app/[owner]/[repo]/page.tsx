import developerLinks from "@/data/bdsg-developer-links.json";
import {developerRepoFor} from "@/lib/bdsg-developer-source";
import shotSources from "@/data/bdsg-screenshot-provenance.json";
import {PublisherIconNotice, IconPending} from "@/components/PublisherIconStatus";
import {AcademyLearn} from "@/components/AcademyLearn";
import {SourceProjectNotice} from "@/components/SourceProjectNotice";
import { AdSense } from "@/components/AdSense";
import { isOfficialVerified, publisherDistribution, publisherInstallPage } from "@/lib/bdsg-releases";
import { ApkLink } from "@/components/ApkLink";
import { GetFossButton } from "@/components/GetFossButton";
import { SidebarAd } from "@/components/SidebarAd";
import { adsAllowed } from "@/lib/ads";
import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/Link";
import { LicenseShield } from "@/components/LicenseShield";
import { Icon } from "@/components/Icon";
import { GhError, getIcon, getInstallCommands, getPlayPackage, getScreenshots, pickAsset, type Asset } from "@/lib/github";
import { loadRepo } from "@/lib/repo";
import { playUrl } from "@/lib/playstore";
import { catalogGet, catalogSimilar, categoriesOf, isBlocked, isHeld } from "@/lib/catalog";
import { securityOf, type ListedFile } from "@/lib/security";
import { SecurityCard } from "@/components/SecurityCard";
import { CATEGORIES } from "@/lib/categories";
import { Busy } from "@/components/Busy";
import { JsonLd } from "@/components/JsonLd";
import { appDescription, appSchema, breadcrumbSchema, platformList } from "@/lib/seo";
import { appPlatform, PLATFORM_BG } from "@/lib/icon";
import { AppIcon } from "@/components/AppIcon";
import {restrictedPublisherHome} from "@/lib/bdsg-restricted-publisher-icons";
import { CopyCommand, CopyPrimary } from "@/components/CopyCommand";
import { ReleasesModal } from "@/components/ReleasesModal";
import { BackButton } from "@/components/BackButton";
import { Markdown } from "@/components/Markdown";
import { Expandable } from "@/components/Expandable";
import { ShareButton } from "@/components/ShareButton";
import { DownloadRows, PrimaryDownload } from "@/components/PlatformFirst";
import { writeupOf } from "@/lib/writeups";
import {CatalogDescription,LocalizedAppTitle,OriginalWriteup} from "@/components/LocalizedCatalog";
import { AboutApp } from "@/components/AboutApp";
import { Glance } from "@/components/Glance";
import { AppCommunity } from "@/components/community/AppCommunity";
import { getReviews, listThreads, REVIEWS_TO_INDEX } from "@/lib/community";
import { PLATFORMS, PLATFORM_ORDER, type PlatformId } from "@/lib/platforms";
import { ago, appDisplayTitle, bytes, compact, isRecent } from "@/lib/format";

export const revalidate = 3600; // built once and kept for an hour; the admin actions revalidate it sooner
// no page is built ahead of time: each is built on its first visit, then kept (a route without this always runs per request)
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: { params: Promise<{ owner: string; repo: string }> }): Promise<Metadata> {
  const { owner, repo } = await params;
  await ensureRuntime();
  if (isBlocked(`${owner}/${repo}`)) return { title: "App not found", robots: { index: false } };
  let app;
  try {
    app = (await loadRepo(owner, repo)).app;
  } catch (e) {
    const known = catalogGet(`${owner}/${repo}`);
    if (!known) return { title: e instanceof GhError && e.missing ? "App not found" : `${repo} by ${owner}`, robots: { index: false } };
    app = known;
  }
  const plats = platformList(app);
  const where = plats.length ? ` for ${plats.map((p) => PLATFORMS[p].label).join(", ")}` : "";
  const shown = appDisplayTitle(app);
  const title = `${shown}${where}: open-source project`;
  const description = appDescription(app, plats);
  const path = `/app/${app.owner}/${app.name}`;
  return {
    title,
    description,
    keywords: [shown, app.name, `${shown} download`, `${shown} open source`, ...app.topics.slice(0, 8)],
    alternates: { canonical: path },
    authors: [{ name: app.owner, url: `/developer/${app.owner}` }],
    // only apps with a license and either our own write-up or a few real reviews are for search engines; the rest stay reachable
    robots: app.license && (writeupOf(app.fullName) || (await getReviews(app.fullName)).reviews.filter((r) => r.body.length >= 80).length >= REVIEWS_TO_INDEX) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { type: "website", url: path, title: `${shown}${where}`, description, images: ["/og.png"] },
    twitter: { card: "summary_large_image", title: `${shown}${where}`, description },
  };
}

export default async function AppPage({ params }: { params: Promise<{ owner: string; repo: string }> }) {
  const { owner, repo } = await params;
  await ensureRuntime();
  if (isBlocked(`${owner}/${repo}`)) notFound();
  let app, release;
  try {
    ({ app, release } = await loadRepo(owner, repo));
  } catch (e) {
    const known = catalogGet(`${owner}/${repo}`);
    if (known) { app = known; release = null; } // GitHub is busy but the catalog still knows this app
    else if (e instanceof GhError && !e.missing) return <Busy what={`${owner}/${repo}`} />;
    else notFound();
  }
  const [similar, liveIcon, installs, shots, playId] = await Promise.all([
    Promise.resolve(catalogSimilar(app, 4)),
    Promise.resolve(undefined),
    Promise.resolve([] as Awaited<ReturnType<typeof getInstallCommands>>),
    Promise.resolve((catalogGet(app.fullName)?.screenshots??[]).filter(x=>{if(shotSources.some(a=>a.repo.toLowerCase()===app.fullName.toLowerCase()&&a.url===x))return true;try{const u=new URL(x);return u.protocol==="https:"&&u.hostname==="raw.githubusercontent.com"&&(u.pathname.toLowerCase().startsWith(`/${app.fullName.toLowerCase()}/`)||u.pathname.toLowerCase().startsWith(`/wiki/${app.fullName.toLowerCase()}/`));}catch{return false;}})),
    Promise.resolve(undefined as Awaited<ReturnType<typeof getPlayPackage>>),
  ]);
  const icon = catalogGet(app.fullName)?.icon ?? liveIcon;
  const [reviews, threads] = await Promise.all([getReviews(app.fullName), listThreads({ repo: app.fullName })]);
  const cats = categoriesOf(app);
  const writeup = writeupOf(app.fullName);
  const showAds = false; // ads only beside our own text

  // one direct download per platform
  const perPlatform: { p: PlatformId; a: Asset }[] = [];
  if (release) {
    for (const p of PLATFORM_ORDER) {
      if (p === "web") continue;
      const a = pickAsset(release.assets, p);
      if (a) perPlatform.push({ p, a });
    }
    // the visitor's own platform is moved to the front in the browser (PlatformFirst), so this page is the same for everyone
  }
  const platform = perPlatform[0]?.p ?? appPlatform(app);
  const used = new Set(perPlatform.map((x) => x.a.name));
  const others = release?.assets.filter((a) => !used.has(a.name)) ?? [];
  const primary = perPlatform[0];
  const apk = perPlatform.find((x) => x.p === "android")?.a;
  // the files behind the buttons; the catalog's list stands in while GitHub is busy
  const listed: ListedFile[] = release ? perPlatform.map((x) => x.a) : Object.values(catalogGet(app.fullName)?.downloads ?? {}).filter((d) => d.file);
  const security:Awaited<ReturnType<typeof securityOf>>={state:listed.length?"unscanned":"none",queued:false,files:listed.map(a=>({name:a.name,result:"unscanned",sha256:a.sha256})),advisories:null,scorecard:null};
  const held = isHeld(app.fullName); // flagged by the malware scan: nothing to download until reviewed

  const developerSource = developerRepoFor(app.fullName, developerLinks);
  const platformNames = perPlatform.map((x) => PLATFORMS[x.p].label);
  if (playId && !platformNames.includes(PLATFORMS.android.label)) platformNames.push(PLATFORMS.android.label);

  // one big button and one list row per platform; the browser picks which comes first (PlatformFirst)
  const order: string[] = perPlatform.map((x) => x.p);
  const buttons: Record<string, React.ReactNode> = {};
  const rows: Record<string, React.ReactNode> = {};
  for (const { p, a } of perPlatform) {
    const architecture = /(?:arm64|aarch64)/i.test(a.name)?" · ARM64":/(?:x64|x86_64|amd64)/i.test(a.name)?" · x64":/universal/i.test(a.name)?" · Universal":""; const label = `Download for ${PLATFORMS[p].label}${architecture} (${bytes(a.size)})`;
    buttons[p] = p === "android"
      ? <ApkLink className="btn-dl" repo={app.fullName} url={a.url}><Icon n="download" size={20} />{label}</ApkLink>
      : <a className="btn-dl" href={a.url}><Icon n="download" size={20} />{label}</a>;
    const row = (
      <>
        <Icon n={p} size={22} />
        <span className="tx"><b>{PLATFORMS[p].label}</b><span translate="no">{a.name}</span></span>
        <span className="sz">{bytes(a.size)}</span>
        <span className="go"><Icon n="download" size={18} /></span>
      </>
    );
    const link = { className: "dl-row", "aria-label": `Download for ${PLATFORMS[p].label}` };
    rows[p] = p === "android" ? <ApkLink repo={app.fullName} url={a.url} {...link}>{row}</ApkLink> : <a href={a.url} {...link}>{row}</a>;
  }

  const schemaPlats = perPlatform.length ? perPlatform.map((x) => x.p) : platformList(app);
  return (
    <>
      <JsonLd
        data={[
          appSchema(app, { platforms: schemaPlats, release, icon: restrictedPublisherHome(icon) ? undefined : icon, downloadUrl: held ? undefined : primary?.a.url, rating: reviews }),
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: schemaPlats[0] ? PLATFORMS[schemaPlats[0]].label : "Apps", path: schemaPlats[0] ? `/platform/${schemaPlats[0]}` : "/" }, { name: appDisplayTitle(app), path: `/app/${app.owner}/${app.name}` }]),
        ]}
      />
      {showAds && <AdSense />}
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span><Link href={`/developer/${app.owner}`}>{app.owner}</Link><span>/</span><span className="cur"><LocalizedAppTitle title={appDisplayTitle(app)} repo={app.fullName} /></span>
      </nav>
      <div className="detail">
        <div className="col">
          <article className="card hcard o1">
            <div className="band" style={platform ? { background: PLATFORM_BG[platform], opacity: 0.35 } : undefined} />
            <BackButton />
            {isRecent(app.pushedAt) && <span className="badge-up">UPDATED</span>}
            <AppIcon icon={icon} name={app.name} platform={platform} className="big-ic" linkPublisher />
            <div className="acts">
              <ShareButton title={appDisplayTitle(app)} />
              <a href={developerSource?.repo_url ?? app.url} target="_blank" rel="noopener noreferrer" aria-label={developerSource ? "BDSG Developer" : "Official upstream source"}>{developerSource ? <img src="/bdsg-symbol.svg" width={20} height={20} alt="" /> : <Icon n="github" />}</a>
              {app.homepage && <a href={app.homepage} target="_blank" rel="noreferrer" aria-label="Website"><Icon n="external" /></a>}
            </div>
            <div className="meta">
              {app.stars > 0 && <span><Icon n="star" filled />{compact(app.stars)}</span>}
              {app.forks > 0 && <span><Icon n="fork" />{compact(app.forks)}</span>}
              {app.pushedAt && <span><Icon n="clock" />{ago(app.pushedAt)}</span>}

            </div>
            <h1><LocalizedAppTitle title={appDisplayTitle(app)} repo={app.fullName} /> <LicenseShield license={app.license} size={24} /></h1>
            <CatalogDescription repo={app.fullName} original={app.description||""} className="desc" /><AcademyLearn repo={app.fullName} /><PublisherIconNotice repo={app.fullName} />{!icon && <IconPending />}
            <div className="tags">{app.topics.slice(0, 10).map((t) => <Link key={t} href={`/search?q=${t}`} rel="nofollow" prefetch={false}>{t}</Link>)}</div>
          </article>

          {writeup && <OriginalWriteup><AboutApp name={appDisplayTitle(app)} w={writeup} /></OriginalWriteup>}
          <Glance app={app} platforms={schemaPlats} version={release?.tag} released={release?.publishedAt} others={similar} steps={false} />

          {shots.length > 0 && (
            <section className="card pad o1 shots" aria-label="Screenshots">
              <h2 className="h2">Screenshots</h2>
              <div className="shots-row">
                {shots.map((u, i) => (
                  <a key={u} href={u} target="_blank" rel="noreferrer" aria-label={`Screenshot ${i + 1}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt={`${appDisplayTitle(app)} screenshot ${i + 1}`} loading="lazy" referrerPolicy="no-referrer" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {release?.body && (
            <section className="card pad o4">
              <h2 className="h2">What’s new in {release.tag}</h2>
              <OriginalWriteup kind="release"><Expandable max={360}><Markdown>{release.body.slice(0, 20000)}</Markdown></Expandable></OriginalWriteup>
            </section>
          )}


        </div>

        <aside className="col">
          <section className="card pad o2">
            <dl className="spec">
              <dt>Version</dt><dd>{release?.tag ?? (["apache/zookeeper","apache/shardingsphere","apache/flink","apache/rocketmq","apache/skywalking","apache/doris","apache/spark","apache/apisix","apache/airflow","apache/incubator-seata","apache/ofbiz-framework","etcd-io/etcd","keycloak/keycloak","k3s-io/k3s","kubernetes/minikube","jupyterlab/jupyterlab","opentofu/opentofu","valkey-io/valkey","milvus-io/milvus","vllm-project/vllm","ray-project/ray","openhpc/ohpc","telegrammessenger/telegram-android","hyprwm/hyprland"].includes(app.fullName.toLowerCase()) && app.version ? `${app.version} ${app.fullName.toLowerCase()==="telegrammessenger/telegram-android"?"(publisher channel observed 2026-12-30; latest APK may change)":"(publisher documentation; no verified installer)"}` : "—")}</dd>
              <dt>{cats.length > 1 ? "Categories" : "Category"}</dt>
              <dd>{cats.map((c, i) => <span key={c}>{i > 0 && ", "}<Link className="link" href={`/category/${c}`}>{CATEGORIES[c].label}</Link></span>)}</dd>
              <dt>Developer</dt><dd><Link className="link" href={`/developer/${app.owner}`}>{app.owner}</Link></dd>
              <dt>License</dt><dd>{app.license ? `Free · Open source (${app.license})` : "None found"}</dd>
              <dt>Platforms</dt><dd>{platformNames.length ? platformNames.join(", ") : installs.length ? "Command line" : "Source code"}</dd>
              {playId && (<><dt>Package</dt><dd>{playId}</dd></>)}
              {app.language && (<><dt>Language</dt><dd translate="no">{app.language}</dd></>)}
              {release?.publishedAt && (<><dt>Released</dt><dd>{ago(release.publishedAt)}</dd></>)}
            </dl>
            {held ? (
              <a className="sec-sum bad" href="#security">
                <Icon n="alert" size={22} />
                <div><b>Downloads held</b><p>The malware scan flagged a file. See the security checks.</p></div>
              </a>
            ) : primary ? (
              <PrimaryDownload order={order} buttons={buttons} />
            ) : installs.length > 0 ? (
              <>
                <CopyPrimary cmd={installs[0].cmd} />
                {app.homepage && (
                  <a className="btn-2" href={app.homepage} target="_blank" rel="noreferrer">Open website</a>
                )}
              </>
            ) : (
              <>
                <CopyPrimary cmd={`git clone ${developerSource?.clone_url ?? app.url+".git"}`} label="Copy clone command" />
                {app.homepage && (
                  <a className="btn-2" href={app.homepage} target="_blank" rel="noreferrer">Open website</a>
                )}
              </>
            )}
            {release && <p style={{fontSize:13,marginTop:12}}>{["gem/oq-engine","ladybirdbrowser/ladybird","jenkinsci/jenkins"].includes(app.fullName.toLowerCase())?"Official publisher download link checked with HTTP HEAD. File size and SHA-256 are publisher-provided metadata, not an installed or signature-verified binary. Not BDSG-signed or scanned.":publisherDistribution(app.fullName)?"Official publisher direct files. URLs and sizes checked using HTTP HEAD; checksum and publisher signature not independently verified. Not BDSG-signed or scanned.":isOfficialVerified(app.fullName)?"Official GitHub release metadata checked by BDSG, including publisher SHA-256 where provided. Files are not BDSG-signed or malware-scanned.":"Official GitHub file link from the pinned GetFoss catalog, independently unverified by BDSG. Check the publisher and file checksum before installing."}</p>}{release && ["gem/oq-engine","ladybirdbrowser/ladybird","jenkinsci/jenkins"].includes(app.fullName.toLowerCase()) && release.assets.filter(a=>a.sha256).map(a=><p key={a.url} style={{fontSize:12,overflowWrap:"anywhere"}}><b>Publisher SHA-256</b> · <code translate="no">{a.sha256}</code></p>)}<a className="btn-2" href={`${app.url}/releases`} target="_blank" rel="noreferrer">Official releases on GitHub</a>
            {!held && playId && (
              <a className="btn-2" href={playUrl(playId)} target="_blank" rel="noreferrer">
                <Icon n="android" size={18} />Get it on Google Play
              </a>
            )}
            {app.fullName.toLowerCase()==="telegrammessenger/telegram-android"&&<a className="btn-2" href="https://t.me/TAndroidAPK/535" target="_blank" rel="noopener noreferrer">Official publisher release notice (13.4.6)</a>}{publisherInstallPage(app.fullName)&&<a className="btn-2" href={publisherInstallPage(app.fullName)} target="_blank" rel="noopener noreferrer">Official publisher installation page</a>}{publisherDistribution(app.fullName)&&<a className="btn-2" href={publisherDistribution(app.fullName)} target="_blank" rel="noopener noreferrer">Official publisher downloads</a>}{!held && release && <ReleasesModal repo={app.fullName} repoUrl={app.url} />}
            <div className="safe"><Icon n="shield" size={22} /><span>{app.license ? `Open source · license ${app.license}` : "The code is public, but we found no license file. Without one you may not have the right to reuse or share it. Ask the developer first."}</span></div>
          </section>

          <SecurityCard security={security} />

          {!held && (!primary || developerSource) && (
            <section className="card pad o3">
              <h2 className="h2" style={{ fontSize: 16, marginBottom: 4 }}>Get the source</h2>{!primary && <SourceProjectNotice />}{developerSource && <a className="btn-2" href={developerSource.repo_url} target="_blank" rel="noopener noreferrer"><img src="/bdsg-symbol.svg" alt="" width={18} height={18} />BDSG Developer</a>}
              <CopyCommand manager="git" cmd={`git clone ${developerSource?.clone_url ?? app.url+".git"}`} />
              {developerSource ? <a className="btn-2" href={app.url} target="_blank" rel="noopener noreferrer">Official upstream source</a> : <CopyCommand manager="ssh" cmd={`git clone git@github.com:${app.fullName}.git`} />}
              <a className="dl-row" href={`${app.url}/archive/HEAD.zip`} aria-label="Download source as ZIP">
                <Icon n="download" size={22} />
                <span className="tx"><b>Download ZIP</b><span>Latest source, no git needed</span></span>
                <span className="go"><Icon n="download" size={18} /></span>
              </a>
            </section>
          )}

          {!held && installs.length > 0 && (
            <section className="card pad o3">
              <h2 className="h2" style={{ fontSize: 16, marginBottom: 4 }}>Install from the command line</h2>
              {installs.map((c) => <CopyCommand key={c.cmd} manager={c.manager} cmd={c.cmd} />)}
            </section>
          )}

          {!held && perPlatform.length > 0 && (
            <section className="card pad o3">
              <h2 className="h2" style={{ fontSize: 16, marginBottom: 4 }}>Direct downloads</h2>
              <DownloadRows order={order} rows={rows} />
              {others.length > 0 && (
                <details className="more">
                  <summary>{others.length} more files</summary>
                  {others.slice(0, 30).map((a) => (
                    <a key={a.name} className="dl-row" href={a.url}>
                      <span className="tx"><span style={{ color: "var(--text)" }}>{a.name}</span></span>
                      <span className="sz">{bytes(a.size)}</span>
                    </a>
                  ))}
                </details>
              )}
            </section>
          )}

          {similar.length > 0 && (
            <section className="card sim o5">
              <span className="cap">Similar</span>
              {similar.map((s) => (
                <Link key={s.fullName} href={`/app/${s.owner}/${s.name}`}>
                  <AppIcon icon={s.icon} name={s.name} platform={appPlatform(s)} className="sim-ic" /><span className="n"><LocalizedAppTitle title={appDisplayTitle(s)} repo={s.fullName} /><LicenseShield license={s.license} /></span><small>★ {compact(s.stars)}</small>
                </Link>
              ))}
            </section>
          )}

          {showAds && <SidebarAd key={app.fullName} />}
        </aside>
      </div>
    </>
  );
}

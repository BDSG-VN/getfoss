import imported from "@/data/bdsg-verified-github-imports.json";
import dist from "@/data/bdsg-publisher-distributions.json";
import raw from "@/data/bdsg-verified-releases.json";
import type { App, Asset, Release } from "./github";
import { platformsFromAssets } from "./platforms";
const publisher = new Map(dist.map(x=>[x.repo.toLowerCase(),x]));
const officialPages:Record<string,string>={"thesysdev/openclaw-os":"https://openui.com/openclaw-os","mintplex-labs/anything-llm":"https://anythingllm.com/download","appflowy-io/appflowy":"https://appflowy.com/download","nextcloud/server":"https://nextcloud.com/install/","jellyfin/jellyfin":"https://jellyfin.org/downloads/server/"};
export const publisherDistribution=(repo:string)=>publisher.get(repo.toLowerCase())?.source;
export const publisherInstallPage=(repo:string)=>officialPages[repo.toLowerCase()];
const official = new Map(raw.apps.map(x=>[x.repo.toLowerCase(),x]));
const officialImported = new Map(imported.map(x=>[x.repo.toLowerCase(),x]));
export const isOfficialVerified = (repo:string)=>official.has(repo.toLowerCase())||officialImported.has(repo.toLowerCase());
function direct(repo:string,tag:string,url:string,name:string,size:number){try{const u=new URL(url);const a=u.pathname.split("/");return u.protocol==="https:"&&u.hostname==="github.com"&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&a.length===7&&`${a[1]}/${a[2]}`.toLowerCase()===repo.toLowerCase()&&a[3]==="releases"&&a[4]==="download"&&decodeURIComponent(a[5])===tag&&decodeURIComponent(a[6])===name&&Number.isSafeInteger(size)&&size>0;}catch{return false;}}
/** Verified GitHub API response first; otherwise the exact official-host release file in the pinned GetFoss catalog. */
export function sourceRelease(app:App):Release|null{
 if(!app.license)return null;
 const pub=publisher.get(app.fullName.toLowerCase());
 if(pub){const allowed=pub.repo==="kovidgoyal/calibre"?"https://download.calibre-ebook.com/9.21.0/":pub.repo==="syncthing/syncthing"?"https://release.syncthingcdn.net/v2.2.0/":pub.repo==="gem/oq-engine"&&pub.tag==="3.26.2-1"?"https://downloads.openquake.org/pkgs/windows/oq-engine/":pub.repo==="ladybirdbrowser/ladybird"&&pub.tag==="2026.52.1 ALPHA"?"https://download.ladybird.org/macos/2026.52.1/":null;const assets:Asset[]=pub.assets.filter(a=>!!allowed&&a.url===allowed+a.name&&/^[a-zA-Z0-9._-]+$/.test(a.name)&&a.head200&&(pub.repo!=="gem/oq-engine"||a.name==="OpenQuake_Engine_3.26.2-1-no-toolkit.exe"&&a.size===404048352&&"sha256" in a&&a.sha256==="cc8e02910f5b5dba63dc8e7104c99b94932fb0efffa23498ce2f0398d85d25c6")&&(pub.repo!=="ladybirdbrowser/ladybird"||a.name==="ladybird-2026.52.1-macOS-arm64.dmg"&&a.size===81367805&&"sha256" in a&&a.sha256==="6a1ea0b7777c3d54dc65327cb70439132b48209c3201ecf4a955a6592f9c9e16")&&Number.isSafeInteger(a.size)&&a.size>0&&["linux","windows","macos"].includes(a.platform)).map(a=>({name:a.name,url:a.url,size:a.size,...( "sha256" in a && typeof a.sha256==="string" && /^[a-f0-9]{64}$/.test(a.sha256)?{sha256:a.sha256}:{}),downloads:0,platforms:[a.platform as "linux"|"windows"|"macos"]}));return assets.length?{tag:pub.tag,name:pub.tag,body:"",publishedAt:"",prerelease:pub.repo==="ladybirdbrowser/ladybird",assets}:null;}
 const iv=officialImported.get(app.fullName.toLowerCase());
 if(iv){const desktopJava=(a:{platform:string;name:string})=>app.fullName.toLowerCase()==="anuken/mindustry"&&a.platform==="desktop-java"&&a.name==="Mindustry.jar";const assets:Asset[]=iv.assets.filter(a=>direct(app.fullName,iv.tag,a.url,a.name,a.size)&&(/^[a-f0-9]{64}$/.test(a.sha256)||(!a.sha256&&"head200" in a&&a.head200===true))&&(["android","ios","linux","windows","macos"].includes(a.platform)||desktopJava(a))).map(a=>({name:a.name,size:a.size,url:a.url,...(a.sha256?{sha256:a.sha256}:{}),downloads:0,platforms:desktopJava(a)?["windows","linux","macos"]:[a.platform as "android"|"ios"|"linux"|"windows"|"macos"]}));return assets.length?{tag:iv.tag,name:iv.name||iv.tag,body:"",publishedAt:iv.date,assets}:null;}
 const v=official.get(app.fullName.toLowerCase());
 if(v){const assets:Asset[]=v.assets.filter(a=>direct(app.fullName,v.tag,a.url,a.name,a.size)&&/^[a-f0-9]{64}$/.test(a.sha256)).map(a=>({name:a.name,size:a.size,url:a.url,sha256:a.sha256,downloads:0,platforms:platformsFromAssets([a.name])}));return assets.length?{tag:v.tag,name:v.name||v.tag,body:"",publishedAt:v.date,assets}:null;}
 if(!app.version)return null;
 const files=Object.values(app.downloads??{}).filter(d=>d.file&&direct(app.fullName,app.version!,d.url,d.name,d.size));
 const assets=[...new Map(files.map(d=>[d.url,d])).values()].map(d=>({name:d.name,size:d.size,url:d.url,downloads:0,platforms:platformsFromAssets([d.name])}));
 return assets.length?{tag:app.version,name:app.version,body:"",publishedAt:"",assets}:null;
}
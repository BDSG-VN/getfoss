import raw from "@/data/bdsg-verified-releases.json";
import type { App, Asset, Release } from "./github";
import { platformsFromAssets } from "./platforms";
const official = new Map(raw.apps.map(x=>[x.repo.toLowerCase(),x]));
export const isOfficialVerified = (repo:string)=>official.has(repo.toLowerCase());
function direct(repo:string,tag:string,url:string,name:string,size:number){try{const u=new URL(url);const a=u.pathname.split("/");return u.protocol==="https:"&&u.hostname==="github.com"&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&a.length===7&&`${a[1]}/${a[2]}`.toLowerCase()===repo.toLowerCase()&&a[3]==="releases"&&a[4]==="download"&&decodeURIComponent(a[5])===tag&&decodeURIComponent(a[6])===name&&Number.isSafeInteger(size)&&size>0;}catch{return false;}}
/** Verified GitHub API response first; otherwise the exact official-host release file in the pinned GetFoss catalog. */
export function sourceRelease(app:App):Release|null{
 if(!app.license)return null;
 const v=official.get(app.fullName.toLowerCase());
 if(v){const assets:Asset[]=v.assets.filter(a=>direct(app.fullName,v.tag,a.url,a.name,a.size)&&/^[a-f0-9]{64}$/.test(a.sha256)).map(a=>({name:a.name,size:a.size,url:a.url,sha256:a.sha256,downloads:0,platforms:platformsFromAssets([a.name])}));return assets.length?{tag:v.tag,name:v.name||v.tag,body:"",publishedAt:v.date,assets}:null;}
 if(!app.version)return null;
 const files=Object.values(app.downloads??{}).filter(d=>d.file&&direct(app.fullName,app.version!,d.url,d.name,d.size));
 const assets=[...new Map(files.map(d=>[d.url,d])).values()].map(d=>({name:d.name,size:d.size,url:d.url,downloads:0,platforms:platformsFromAssets([d.name])}));
 return assets.length?{tag:app.version,name:app.version,body:"",publishedAt:"",assets}:null;
}
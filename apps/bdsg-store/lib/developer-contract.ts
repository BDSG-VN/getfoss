export const SCHEMA="bdsg.apps.v1";
export const PLATFORMS=["android","ios","windows","macos","linux","web","zalo","bdsg-os"] as const;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const slugOk=(v:unknown):v is string=>typeof v==="string"&&/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(v);
const obj=(v:unknown):Record<string,unknown>|null=>v!==null&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:null;
const txt=(v:unknown,n:number):v is string=>typeof v==="string"&&v.trim().length>0&&v.length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
const date=(v:unknown):v is string=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&v.length<=40&&Number.isFinite(Date.parse(v));
const platform=(v:unknown):v is string=>typeof v==="string"&&PLATFORMS.includes(v as typeof PLATFORMS[number]);
function https(v:unknown){if(typeof v!=="string"||v.length>2048)return null;try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export type ReleasedApp={id:string;slug:string;name:string;summary:string;developer_name:string;platforms:string[];icon_url:string|null;source_url:string|null;license_spdx:string|null;status:"RELEASED";updated_at:string};
export type ReleasedArtifact={id:string;version:string;platform:string;architecture:string|null;download_url:string;sha256:string;bytes:number;release_notes:string|null;published_at:string;status:"RELEASED"};
export function parseApp(raw:unknown, origin:string):ReleasedApp|null{
 const x=obj(raw);if(!x||x.status!=="RELEASED"||!uuid(x.id)||!slugOk(x.slug)||!txt(x.name,120)||typeof x.summary!=="string"||x.summary.length>1200||!txt(x.developer_name,120)||!Array.isArray(x.platforms)||x.platforms.length<1||x.platforms.length>8||!x.platforms.every(platform)||!date(x.updated_at))return null;
 const icon=https(x.icon_url);const verifiedIcon=icon&&new URL(icon).origin===origin?icon:null;
 return {id:x.id,slug:x.slug,name:x.name,summary:x.summary,developer_name:x.developer_name,platforms:[...new Set(x.platforms as string[])],icon_url:verifiedIcon,source_url:https(x.source_url),license_spdx:txt(x.license_spdx,80)?x.license_spdx:null,status:"RELEASED",updated_at:x.updated_at};
}
export function artifactUrl(v:unknown, origin:string):string|null{
 if(typeof v!=="string"||v.length>512)return null;
 try{const u=new URL(v);const p=u.pathname.match(/^\/api\/v1\/artifacts\/([0-9a-f-]{36})\/download$/i);if(u.origin!==origin||u.username||u.password||u.search||u.hash||!p||!uuid(p[1]))return null;return u.href;}catch{return null;}
}
export function parseArtifact(raw:unknown,origin:string):ReleasedArtifact|null{
 const x=obj(raw);if(!x||x.status!=="RELEASED"||!uuid(x.id)||!txt(x.version,80)||!platform(x.platform)||typeof x.sha256!=="string"||! /^[0-9a-f]{64}$/.test(x.sha256)||typeof x.bytes!=="number"||!Number.isSafeInteger(x.bytes)||x.bytes<=0||!date(x.published_at))return null;
 const url=artifactUrl(x.download_url,origin);if(!url)return null;
 return {id:x.id,version:x.version,platform:x.platform,architecture:txt(x.architecture,40)?x.architecture:null,download_url:url,sha256:x.sha256,bytes:x.bytes,release_notes:txt(x.release_notes,2000)?x.release_notes:null,published_at:x.published_at,status:"RELEASED"};
}
export function parseSearch(raw:unknown,origin:string) {
 const x=obj(raw);if(!x||x.schema!==SCHEMA||!Array.isArray(x.apps)||x.apps.length>100)throw new Error("Invalid developer search contract");
 const apps=x.apps.map(a=>parseApp(a,origin)).filter((a):a is ReleasedApp=>a!==null);
 const seen=new Set<string>();const dedup=apps.filter(a=>{if(seen.has(a.id)||seen.has(a.slug))return false;seen.add(a.id);seen.add(a.slug);return true;});
 const cursor=typeof x.next_cursor==="string"&&x.next_cursor.length<=512?x.next_cursor:null;
 return {schema:SCHEMA,apps:dedup,next_cursor:cursor};
}
export function parseReleases(raw:unknown,slug:string,origin:string){
 const x=obj(raw);if(!x||x.schema!==SCHEMA||x.slug!==slug||!uuid(x.app_id)||!Array.isArray(x.releases)||x.releases.length>200)throw new Error("Invalid developer release contract");
 return {schema:SCHEMA,app_id:x.app_id,slug,releases:x.releases.map(r=>parseArtifact(r,origin)).filter((r):r is ReleasedArtifact=>r!==null)};
}
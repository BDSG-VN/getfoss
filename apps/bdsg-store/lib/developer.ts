import {parseSearch,parseReleases,slugOk,PLATFORMS} from "./developer-contract";
export function developerOrigin():string|null {
 const raw=process.env.BDSG_DEVELOPER_API_ORIGIN;
 if(!raw)return null;
 try{
  const u=new URL(raw);
  const fixture=process.env.BDSG_STAGING_FIXTURE==="1"&&u.protocol==="http:"&&u.hostname==="127.0.0.1";
  const allowed=u.protocol==="https:"&&(u.hostname==="developer.bdsg.vn"||u.hostname==="developer-stg.paas.bdsg.vn"||u.hostname==="developer-staging.paas.bdsg.vn");
  if((!fixture&&!allowed)||u.username||u.password||u.pathname!=="/"||u.search||u.hash)return null;
  return u.origin;
 }catch{return null;}
}
async function boundedJson(url:URL){
 const res=await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000),headers:{Accept:"application/json"}});
 if(res.status===404)return null;
 if(!res.ok||!res.headers.get("content-type")?.includes("application/json")||!res.body)throw new Error("Developer API unavailable");
 const reader=res.body.getReader();const chunks:Uint8Array[]=[];let total=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>1_048_576){await reader.cancel();throw new Error("Developer response too large");}chunks.push(value);}}finally{reader.releaseLock();}
 return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function searchReleased(q="",platform="",limit=24,cursor=""){
 const origin=developerOrigin();if(!origin)return {available:false,apps:[],next_cursor:null} as const;
 try{const url=new URL("/api/v1/apps/search",origin);url.searchParams.set("q",q.slice(0,160));if(PLATFORMS.includes(platform as typeof PLATFORMS[number]))url.searchParams.set("platform",platform);url.searchParams.set("limit",String(Math.max(1,Math.min(100,limit))));if(cursor&&cursor.length<=512)url.searchParams.set("cursor",cursor);
 const raw=await boundedJson(url);const parsed=parseSearch(raw,origin);return {available:true,...parsed};
 }catch{return {available:false,apps:[],next_cursor:null} as const;}
}
export async function releasesFor(slug:string){
 const origin=developerOrigin();if(!origin||!slugOk(slug))return null;
 try{const raw=await boundedJson(new URL("/api/v1/apps/"+encodeURIComponent(slug)+"/releases",origin));if(raw===null)return null;return parseReleases(raw,slug,origin);}catch{return null;}
}
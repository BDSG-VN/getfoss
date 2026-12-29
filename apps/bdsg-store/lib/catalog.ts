import {PLATFORM_ORDER} from "./getfoss-platforms";
import data from "@/data/catalog.json";
export type OssEntry={key:string;repo:string;name:string;summary:string;license:string;platforms:string[];provenance:string;sourceUrl:string;releasePage:string;version:string|null;assetEvidence:{platform:string;name:string;bytes:number}[];stars:number|null;updatedAt:string;category:string;docsUrl:string|null;forkUrl:string|null;nativeDetailUrl?:string;nativePlatformEvidence?:string;compatibilityNote?:string|null;publisherFileMetadata?:{platform:string;architecture:string;name:string;bytes:number;sha256:string;release_page:string;evidence:string;signature:string;installable:false}[]};
type Catalog={schema:string;upstreamCommit:string;upstreamGeneratedAt:string;upstreamCount:number;reviewedCount:number;heldUpstream:number;heldResearch:number;count:number;items:OssEntry[]};
export const catalog=data as Catalog;
export const platformLabels: Record<string,string> = {android:"Android",ios:"iOS",windows:"Windows",macos:"macOS",linux:"Linux",web:"Web",zalo:"Zalo Mini App","bdsg-os":"BDSG OS"};
export const platformIds=[...PLATFORM_ORDER,"zalo","bdsg-os"];
export function listOss(q:string, platform:string, page:number, size=24) {
 const needle=q.trim().toLowerCase().slice(0,160);
 const found=catalog.items.filter(x=>(!platform || x.platforms.includes(platform)) && (!needle || [x.name,x.repo,x.summary,x.category].join(" ").toLowerCase().includes(needle)));
 const start=Math.max(0,page-1)*size;
 return {total:found.length,items:found.slice(start,start+size)};
}
export function getOss(owner:string,repo:string) {return catalog.items.find(x=>x.key===owner.toLowerCase()+"/"+repo.toLowerCase());}
export function ossHref(x:OssEntry){return "/software/"+x.key.split("/").map(encodeURIComponent).join("/");}
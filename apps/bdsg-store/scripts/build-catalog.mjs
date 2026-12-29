// GetFoss source snapshot + optional reviewed BDSG Software public metadata.
// Do not copy private receipt fields, arbitrary install commands, remote image assets or unverified downloads.
import fs from "node:fs";
const [source, research, ...forkFiles] = process.argv.slice(2);
if (!source || !research) throw new Error("Usage: node scripts/build-catalog.mjs getfoss-catalog.json bdsg-reviewed-public.json [fork-map.json...]");
const base = JSON.parse(fs.readFileSync(source,"utf8")); const rows=JSON.parse(fs.readFileSync(research,"utf8"));
const validRepo = s => typeof s === "string" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s) && !s.includes("..");
const text=(v,n=600)=>typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,n):"";
const key=s=>s.toLowerCase();
const platforms=["android","ios","windows","macos","linux","web"];
const allowedLicense=/^(?:MIT|Apache-2\.0|BSD-[23]-Clause|GPL-[23]\.0(?:-only|-or-later)?|AGPL-3\.0(?:-only|-or-later)?|LGPL-[23]\.0(?:-only|-or-later)?|LGPL-2\.1(?:-only|-or-later)?|MPL-2\.0|ISC|Unlicense|Zlib|0BSD|CC0-1\.0|EUPL-1\.2|EPL-2\.0|BSL-1\.0|WTFPL)$/;
const forks = new Map();
for(const f of forkFiles){const rawMap=JSON.parse(fs.readFileSync(f,"utf8"));for(const x of (Array.isArray(rawMap)?rawMap:rawMap.forks??[])){const repo=x.repo_key??x.upstream??x.fork_parent; const raw=x.bdsg_fork_url??x.fork_url; if(!validRepo(repo)||typeof raw!=="string"||!/^https:\/\/github\.com\/BDSG-VN\/[A-Za-z0-9_.-]+$/.test(raw))continue; if(x.native_github_fork_verified!==true && x.public!==true && x.fork_visibility!=="public")continue; forks.set(key(repo),raw);}}
const map=new Map();let held=0;
for(const x of base.apps??[]){
 if(!validRepo(x.fullName)||!allowedLicense.test(x.license??"")||x.url?.toLowerCase()!==("https://github.com/"+x.fullName).toLowerCase()){held++;continue;}
 const repo=x.fullName;const p=platforms.filter(k=>x.downloads?.[k]);const assets=[];
 for(const k of p){const d=x.downloads[k];if(d?.file===true&&typeof d.url==="string"&&d.url.toLowerCase().startsWith(("https://github.com/"+repo+"/releases/download/").toLowerCase())&&Number.isSafeInteger(d.size)&&d.size>0){assets.push({platform:k,name:text(d.name,160),bytes:d.size});}}
 map.set(key(repo),{key:key(repo),repo,name:text(x.name,120),summary:text(x.description),license:x.license,platforms:p,provenance:"getfoss-snapshot",sourceUrl:"https://github.com/"+repo,releasePage:"https://github.com/"+repo+"/releases",version:text(x.version,80)||null,assetEvidence:assets,stars:Number.isSafeInteger(x.stars)?x.stars:null,updatedAt:text(x.pushedAt,40),category:"",docsUrl:null,forkUrl:forks.get(key(repo))??null});
}
let reviewed=0,reviewHeld=0;
for(const x of rows){
 if(!validRepo(x.repo_key)||x.license_metadata_verified!==true||x.catalog_license_conflict===true||!allowedLicense.test(x.license_spdx_id??"")){reviewHeld++;continue;}
 const repo=x.repo_key;const k=key(repo); const previous=map.get(k);const url="https://github.com/"+repo;
 const docs=typeof x.documentation_url==="string" && /^https:\/\//.test(x.documentation_url) ? x.documentation_url:null;
 map.set(k,{...(previous??{key:k,repo,name:text(x.project,120)||repo.split("/")[1],platforms:[],releasePage:url+"/releases",version:null,assetEvidence:[],stars:null,updatedAt:text(x.metadata_checked_at,40)}),summary:text(x.description_vi,800)||previous?.summary||"",license:x.license_spdx_id,provenance:"bdsg-reviewed-metadata",sourceUrl:url,category:text(x.category_candidate,120),docsUrl:docs,forkUrl:forks.get(k)??null});
 reviewed++;
}
const output={schema:"bdsg.oss.catalog.v1",upstreamCommit:"06e9511ae952ac0369a2fa10d96173313364a600",upstreamGeneratedAt:base.generatedAt,upstreamCount:base.apps.length,reviewedCount:reviewed,heldUpstream:held,heldResearch:reviewHeld,count:map.size,items:[...map.values()].sort((a,b)=>Number(b.provenance==="bdsg-reviewed-metadata")-Number(a.provenance==="bdsg-reviewed-metadata") || (b.stars??0)-(a.stars??0) || a.key.localeCompare(b.key))};
fs.writeFileSync(new URL("../data/catalog.json",import.meta.url),JSON.stringify(output,null,2)+"\n");
console.log({count:output.count,upstreamCount:output.upstreamCount,reviewed,held,reviewHeld,forks:output.items.filter(x=>x.forkUrl).length});
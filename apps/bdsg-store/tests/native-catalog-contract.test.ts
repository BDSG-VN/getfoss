import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const data=JSON.parse(readFileSync(new URL("../data/catalog.json",import.meta.url),"utf8"));
const rows=data.items as any[];
test("native catalog additive and no fake holds or duplicate projects",()=>{
 assert.equal(rows.length,766);assert.equal(data.count,766);assert.equal(data.nativeCatalogAddedCount,87);
 assert.equal(new Set(rows.map(x=>x.key)).size,766);assert(!rows.some(x=>x.key==="anze/keyclucask"));
 assert.equal(rows.filter(x=>x.provenance==="bdsg-native-web-product-source-introduction").length,87);
 assert.equal(rows.filter(x=>x.platforms.includes("linux")).length,282);
 assert.equal(rows.filter(x=>x.platforms.includes("bdsg-os")).length,0);
 for(const r of rows){assert(/^\/vi\/app\/[A-Za-z0-9_.%-]+\/[A-Za-z0-9_.%-]+$/.test(r.nativeDetailUrl),r.key);assert(/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r.sourceUrl),r.key);}
});
test("OpenClaw family Linux source-only metadata, not signed or installable",()=>{
 const family=rows.filter(x=>["openclaw/openclaw","thesysdev/openclaw-os","iamlukethedev/claw3d"].includes(x.key));assert.equal(family.length,3);assert.equal(rows.filter(x=>x.platforms.includes("linux")&&[x.name,x.repo,x.summary,x.category].join(" ").toLowerCase().includes("openclaw")).length,3);assert(family.every(x=>x.platforms.includes("linux")&&!x.platforms.includes("bdsg-os")&&x.compatibilityNote));
 const o=family.find(x=>x.key==="openclaw/openclaw");assert.equal(o.version,"v2026.12.23");
 assert.equal(o.publisherFileMetadata.length,2);
 for(const x of o.publisherFileMetadata){assert.equal(x.platform,"linux");assert.equal(x.installable,false);assert.equal(x.signature,"not BDSG verified");assert.equal(x.architecture,"amd64");assert(/^[a-f0-9]{64}$/.test(x.sha256));assert(x.bytes>0);assert(!("download_url" in x)&&!("url" in x));}
 assert(family.filter(x=>x.key!=="openclaw/openclaw").every(x=>!x.publisherFileMetadata&&x.assetEvidence.length===0));
});
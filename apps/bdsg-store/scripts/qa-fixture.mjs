// Local-only synthetic integration test. No server data, user credentials, or real executable.
import http from "node:http";import {spawn} from "node:child_process";import assert from "node:assert/strict";import {createHash} from "node:crypto";import {setTimeout as delay} from "node:timers/promises";
const id="12345678-1234-4234-8234-123456789012",aid="22345678-1234-4234-8234-123456789012",draftId="32345678-1234-4234-8234-123456789012";
const content=Buffer.from("abc"); const sha=createHash("sha256").update(content).digest("hex");let approved=false;let totalCalls=0;
const json=(res,v,status=200)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(v));};
const demo={id,slug:"synthetic-approved",name:"SYNTHETIC QA APPROVED",summary:"Fictional non-production artifact",developer_name:"QA synthetic",platforms:["android","linux","bdsg-os"],status:"RELEASED",updated_at:"2026-12-29T12:00:00Z"};
const draft={...demo,id:draftId,slug:"synthetic-hidden-draft",name:"DO NOT LEAK SYNTHETIC DRAFT",status:"DRAFT"};
const fixture=http.createServer((req,res)=>{totalCalls++;const u=new URL(req.url??"/","http://127.0.0.1");const origin="http://127.0.0.1:"+fixture.address().port;
 if(u.pathname==="/api/v1/apps/search")return json(res,{schema:"bdsg.apps.v1",apps:approved?[draft,{...demo,internal_note:"PRIVATE QA NOTE"}]:[draft],next_cursor:null});
 if(u.pathname==="/api/v1/apps/synthetic-approved/releases"&&approved)return json(res,{schema:"bdsg.apps.v1",app_id:id,slug:demo.slug,releases:[{id:aid,version:"1.0.0-qa",platform:"bdsg-os",architecture:"test",download_url:origin+"/api/v1/artifacts/"+aid+"/download",sha256:sha,bytes:3,published_at:"2026-12-29T12:00:00Z",status:"RELEASED",private_note:"PRIVATE QA NOTE"},{id:draftId,version:"DRAFT VERSION",platform:"android",download_url:origin+"/api/v1/artifacts/"+draftId+"/download",sha256:sha,bytes:3,published_at:"2026-12-29T12:00:00Z",status:"DRAFT"},{id:draftId,version:"MALICIOUS URL",platform:"android",download_url:"https://attacker.invalid/evil.apk",sha256:sha,bytes:3,published_at:"2026-12-29T12:00:00Z",status:"RELEASED"}]});
 if(u.pathname==="/api/v1/artifacts/"+aid+"/download"&&approved){res.writeHead(200,{"Content-Type":"application/octet-stream","Content-Length":3});return res.end(content);}
 return json(res,{error:"not found"},404);
});
await new Promise(r=>fixture.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+fixture.address().port;
const probe=http.createServer();await new Promise(r=>probe.listen(0,"127.0.0.1",r));const port=probe.address().port;await new Promise(r=>probe.close(r));
const store="http://127.0.0.1:"+port;const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],{env:{...process.env,NEXT_TELEMETRY_DISABLED:"1",BDSG_DEVELOPER_API_ORIGIN:origin,BDSG_STAGING_FIXTURE:"1",BDSG_PUBLIC_LIVE:"0",BDSG_STORE_OIDC_CLIENT_ID:"",BDSG_STORE_SESSION_KEY:"",BDSG_STORE_ORIGIN:""},stdio:["ignore","pipe","pipe"]});
let logs="";child.stdout.on("data",x=>logs+=x);child.stderr.on("data",x=>logs+=x);
const request=(path,opts)=>fetch(store+path,{redirect:"manual",...opts});
try{
 let ready=false;for(let i=0;i<100;i++){try{const r=await request("/api/v1/health");if(r.ok){ready=true;break;}}catch{}await delay(200);}assert.ok(ready,logs);
 const health=await (await request("/api/v1/health")).json();assert.ok(health.oss_catalog>=600);assert.equal(health.sso_configured,false);
 let home=await request("/");let html=await home.text();assert.equal(home.status,200);assert.ok(html.includes("BDSG App Store"));assert.ok(html.includes("Kho mã nguồn mở"));assert.ok(!html.includes(draft.name));assert.equal(home.headers.get("x-robots-tag"),"noindex, nofollow");
 let sr=await (await request("/api/v1/apps/search")).json();assert.equal(sr.apps.length,0);assert.equal((await request("/released/synthetic-hidden-draft")).status,404);
 assert.equal((await request("/api/auth/login")).status,503);assert.equal((await request("/api/auth/logout",{method:"POST"})).status,403);
 approved=true;
 sr=await (await request("/api/v1/apps/search")).json();assert.equal(sr.apps.length,1);assert.equal(sr.apps[0].slug,demo.slug);assert.equal("internal_note" in sr.apps[0],false);
 home=await request("/");html=await home.text();assert.ok(html.includes(demo.name));assert.ok(!html.includes(draft.name));assert.ok(!html.includes("PRIVATE QA NOTE"));
 const rel=await (await request("/api/v1/apps/synthetic-approved/releases")).json();assert.equal(rel.releases.length,1);assert.equal(rel.releases[0].sha256,sha);assert.equal(rel.releases[0].platform,"bdsg-os");assert.equal(rel.releases[0].trust.automatic_install,false);assert.equal(rel.releases[0].trust.signature,"not-verified");assert.equal("private_note" in rel.releases[0],false);
 const detail=await request("/released/synthetic-approved");const body=await detail.text();assert.equal(detail.status,200);assert.ok(body.includes(sha));assert.ok(body.includes("/api/v1/artifacts/"+aid+"/download"));assert.ok(!body.includes("MALICIOUS URL"));assert.ok(!body.includes("DRAFT VERSION"));
 const file=await fetch(rel.releases[0].download_url);const bytes=Buffer.from(await file.arrayBuffer());assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 assert.equal((await request("/api/v1/apps/synthetic-hidden-draft/releases")).status,404);const os=await (await request("/api/v1/store/catalog?platform=bdsg-os")).json();assert.equal(os.schema,"bdsg.store.catalog.v1");assert.equal(os.released_apps.length,1);assert.equal(os.released_apps[0].automatic_install,false);assert.ok(os.source_projects.every(x=>x.intro_only&&!x.installable));const linux=await (await request("/api/v1/store/catalog?platform=linux")).json();assert.equal(linux.schema,"bdsg.store.catalog.v1");assert.ok(linux.source_projects.every(x=>x.platforms.includes("linux")&&x.intro_only&&!x.installable));
 for(const path of ["/admin","/api/admin","/submit","/sponsor","/community","/get-app"])assert.equal((await request(path)).status,404,path);
 const search=await request("/?q=gogs");const sh=await search.text();assert.ok(sh.includes("gogs/gogs"));assert.ok(sh.includes("https://github.com/BDSG-VN/gogs"));
 const oss=await request("/software/gogs/gogs");assert.equal(oss.status,200);const ossBody=await oss.text();assert.ok(ossBody.includes("https://github.com/gogs/gogs/releases"));assert.ok(!ossBody.includes("releases/download/"));
 console.log(JSON.stringify({status:"PASS",ossCatalog:health.oss_catalog,approvedVisible:true,draftHidden:true,unsafeArtifactHidden:true,realSyntheticDownloadHash:sha,oldAdminPaymentRoutesBlocked:true,ssoconfigured:false,upstreamSourceLinksVerified:true,osBrowseAndTrustGate:true,developerFixtureRequests:totalCalls},null,2));
 }finally{child.kill();await new Promise(r=>fixture.close(r));}
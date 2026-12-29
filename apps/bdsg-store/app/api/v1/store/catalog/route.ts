import {NextRequest,NextResponse} from "next/server";
import {listOss,ossHref,platformIds} from "@/lib/catalog";
import {searchReleased} from "@/lib/developer";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){
 const p=req.nextUrl.searchParams,q=(p.get("q")??"").slice(0,160),platform=p.get("platform")??"";
 if(platform&&!platformIds.includes(platform))return NextResponse.json({error:"Unsupported platform"},{status:400});
 const limit=Math.min(100,Math.max(1,Number.parseInt(p.get("limit")??"24",10)||24));
 const page=Math.min(10000,Math.max(1,Number.parseInt(p.get("page")??"1",10)||1));
 const [oss,released]=await Promise.all([Promise.resolve(listOss(q,platform,page,limit)),searchReleased(q,platform,limit,(p.get("cursor")??"").slice(0,512))]);
 return NextResponse.json({schema:"bdsg.store.catalog.v1",platform:platform||null,source_total:oss.total,page,limit,source_projects:oss.items.map(x=>({kind:"source-intro",key:x.key,repo:x.repo,name:x.name,summary:x.summary,license:x.license,platforms:x.platforms,source_url:x.sourceUrl,release_page:x.releasePage,fork_url:x.forkUrl,detail_url:x.nativeDetailUrl??ossHref(x),native_detail_url:x.nativeDetailUrl??null,version:x.version,platform_evidence:x.nativePlatformEvidence??null,compatibility_note:x.compatibilityNote??null,publisher_file_metadata:x.publisherFileMetadata??[],intro_only:true,installable:false})),developer_available:released.available,released_apps:released.apps.map(x=>({...x,kind:"released-app",release_details_url:"/api/v1/apps/"+x.slug+"/releases",automatic_install:false})),next_cursor:released.next_cursor,install_policy:"browse-and-explicit-manual-download-only",signature_trust:"not-verified"},{headers:{"Cache-Control":"no-store"}});
}
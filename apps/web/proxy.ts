import { NextResponse, type NextRequest } from "next/server";
/** BDSG public mirror: read-only native storefront; never expose upstream admin or payment/write endpoints. */
export function proxy(req: NextRequest) {
 const raw=req.nextUrl.pathname;
 const pathname=raw.replace(/^\/(en|zh-cn|zh-tw|hi|es|ar|fr|bn|pt|ru|ur|id|de|ja|mr|te|tr|ta|vi|ko)(?=\/|$)/,"")||"/";
 const blocked=/^\/(admin|community|submit|sponsor|refund|contact|get-app)(\/|$)/i.test(pathname);
 const readApi=/^\/api\/(releases|more|suggest|config|v1\/[^/]+(?:\/[^/]+){0,2})\/?$/i.test(pathname);
 if((req.method!=="GET"&&req.method!=="HEAD")||blocked||(pathname.startsWith("/api/")&&!readApi))return new NextResponse("Not found",{status:404,headers:{"Cache-Control":"no-store"}});
 return NextResponse.next();
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico).*)"]};
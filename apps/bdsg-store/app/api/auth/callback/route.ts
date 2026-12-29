import {NextRequest,NextResponse} from "next/server";
import {authSettings,exchangeCallback,seal,unseal,Flow,FLOW_COOKIE,SESSION_COOKIE,cookieOptions,sessionMaxAge} from "@/lib/auth";
export const runtime="nodejs";
export async function GET(req:NextRequest){const s=authSettings();if(!s)return NextResponse.json({error:"SSO unavailable"},{status:503});const flow=unseal<Flow>(req.cookies.get(FLOW_COOKIE)?.value,"flow");
 const r=NextResponse.redirect(new URL(flow?"/?login=ok":"/?login=failed",s.origin));r.cookies.set(FLOW_COOKIE,"",{...cookieOptions,maxAge:0});r.headers.set("Cache-Control","no-store");if(!flow)return r;
 try{const session=await exchangeCallback(req.nextUrl.search,flow);if(session.exp<=Date.now()/1000)throw new Error("Expired session");r.cookies.set(SESSION_COOKIE,seal(session,"session"),{...cookieOptions,maxAge:Math.min(sessionMaxAge,Math.floor(session.exp-Date.now()/1000))});return r;}catch{r.headers.set("Location",new URL("/?login=failed",s.origin).href);return r;}
}
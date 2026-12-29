import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import * as oidc from "openid-client";
import {cookies} from "next/headers";
export const ISSUER="https://id.bdsg.vn/realms/bdsg";
export const FLOW_COOKIE="__Host-bdsg-store-flow";
export const SESSION_COOKIE="__Host-bdsg-store-session";
const FLOW_TTL=300;
const SESSION_TTL=3600;
export type Flow={verifier:string;state:string;nonce:string;exp:number};
export type Session={sub:string;alias:string;exp:number};
export function authSettings(){
 const clientId=process.env.BDSG_STORE_OIDC_CLIENT_ID, origin=process.env.BDSG_STORE_ORIGIN,key=process.env.BDSG_STORE_SESSION_KEY;
 if(!clientId||!origin||!key||! /^[A-Za-z0-9._-]{4,100}$/.test(clientId)||! /^[A-Fa-f0-9]{64}$/.test(key))return null;
 try{const u=new URL(origin);if(u.protocol!=="https:"||u.username||u.password||u.pathname!=="/"||u.search||u.hash||!(u.hostname==="apps.bdsg.vn"||u.hostname==="apps-store-stg.paas.bdsg.vn"||u.hostname==="appstore-getfoss-stg.paas.bdsg.vn"||u.hostname==="appstore-stg.paas.bdsg.vn"))return null;return {clientId,origin:u.origin,key:Buffer.from(key,"hex")};}catch{return null;}
}
export function seal(value:object,purpose:string){const s=authSettings();if(!s)throw new Error("SSO not ready");const iv=randomBytes(12);const c=createCipheriv("aes-256-gcm",s.key,iv);c.setAAD(Buffer.from(purpose));const enc=Buffer.concat([c.update(JSON.stringify(value),"utf8"),c.final()]);return Buffer.concat([iv,c.getAuthTag(),enc]).toString("base64url");}
export function unseal<T extends {exp:number}>(value:string|undefined,purpose:string):T|null{
 const s=authSettings();if(!s||!value||value.length>4096)return null;
 try{const raw=Buffer.from(value,"base64url");if(raw.length<29)return null;const d=createDecipheriv("aes-256-gcm",s.key,raw.subarray(0,12));d.setAAD(Buffer.from(purpose));d.setAuthTag(raw.subarray(12,28));const data=JSON.parse(Buffer.concat([d.update(raw.subarray(28)),d.final()]).toString("utf8")) as T;return typeof data.exp==="number"&&data.exp>Date.now()/1000?data:null;}catch{return null;}
}
export const cookieOptions={httpOnly:true,secure:true,sameSite:"lax" as const,path:"/"};
export const flowMaxAge=FLOW_TTL;
export const sessionMaxAge=SESSION_TTL;
export async function currentSession(){const jar=await cookies();return unseal<Session>(jar.get(SESSION_COOKIE)?.value,"session");}
let cached:Promise<oidc.Configuration>|null=null;
export async function getOidc(){
 const s=authSettings();if(!s)throw new Error("SSO not configured");
 if(!cached){cached=oidc.discovery(new URL(ISSUER),s.clientId,undefined,oidc.None()).then(c=>{const md=c.serverMetadata();if(md.issuer!==ISSUER||!md.code_challenge_methods_supported?.includes("S256")||!md.authorization_endpoint?.startsWith(ISSUER+"/")||!md.token_endpoint?.startsWith(ISSUER+"/"))throw new Error("Unexpected BDSG ID issuer metadata");oidc.enableNonRepudiationChecks(c);return c;}).catch(e=>{cached=null;throw e;});}
 return cached;
}
export async function buildLogin(){
 const s=authSettings();if(!s)throw new Error("SSO disabled");const config=await getOidc();
 const flow={verifier:oidc.randomPKCECodeVerifier(),state:oidc.randomState(),nonce:oidc.randomNonce(),exp:Math.floor(Date.now()/1000)+FLOW_TTL};
 const url=oidc.buildAuthorizationUrl(config,{redirect_uri:s.origin+"/api/auth/callback",scope:"openid profile",response_type:"code",code_challenge:await oidc.calculatePKCECodeChallenge(flow.verifier),code_challenge_method:"S256",state:flow.state,nonce:flow.nonce});
 return {flow,url};
}
export async function exchangeCallback(search:string,flow:Flow){
 const s=authSettings();if(!s||!flow.verifier||!flow.state||!flow.nonce)throw new Error("SSO flow invalid");
 const config=await getOidc();const current=new URL(s.origin+"/api/auth/callback"+search);
 const tokens=await oidc.authorizationCodeGrant(config,current,{pkceCodeVerifier:flow.verifier,expectedState:flow.state,expectedNonce:flow.nonce,idTokenExpected:true});
 const c=tokens.claims();if(!c||typeof c.sub!=="string"||c.iss!==ISSUER||!Number.isFinite(c.exp))throw new Error("Missing verified identity");
 const alias=typeof c.preferred_username==="string"?c.preferred_username.slice(0,120):"Tài khoản BDSG";
 return {sub:c.sub,alias,exp:Math.min(Math.floor(Date.now()/1000)+SESSION_TTL,c.exp)} as Session;
}
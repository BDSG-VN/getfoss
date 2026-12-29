import {ago as upstreamAgo,appTitle as upstreamTitle} from "@getfoss/shared/format";
export * from "@getfoss/shared/format";
export function ago(iso:string){if(!iso||!Number.isFinite(Date.parse(iso)))return "Unknown";return upstreamAgo(iso)}
const names:Record<string,string>={"openclaw":"OpenClaw","openclaw-os":"OpenClaw OS","claw3d":"Claw3D"};
export function appTitle(name:string){return names[name.toLowerCase()]??upstreamTitle(name)}
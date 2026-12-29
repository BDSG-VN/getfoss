import {BDSGNotice} from "@/components/BDSGNotice";
import {GUIDES,guideBySlug} from "@/lib/guides";
import {notFound} from "next/navigation";
export function generateStaticParams(){return GUIDES.map(g=>({slug:g.slug}))}
export default async function Page({params}:{params:Promise<{slug:string}>}){const g=guideBySlug((await params).slug);if(!g)notFound();return <BDSGNotice kind="guides" guide={{slug:g.slug,title:g.title}}/>}
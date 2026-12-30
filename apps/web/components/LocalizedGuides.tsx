"use client";
import Link from "@/components/Link";
import {useLocale} from "@/lib/useLocale";
import {catalogLabels} from "./LocalizedCatalog";
import guides from "@/data/bdsg-guides-vi.json";
type Guide={slug:string;title:string;description?:string};
const vi=new Map(guides.map(row=>[row[0],row]));
export function GuideTitle({guide}:{guide:Guide}){
 const locale=useLocale()??"en",t=catalogLabels(locale),row=vi.get(guide.slug);
 return <span translate="no" lang={locale==="vi"&&row?"vi":"en"} title={locale!=="vi"&&locale!=="en"?t[2]:undefined}>{locale==="vi"&&row?row[1]:guide.title}</span>
}
export function LocalizedGuideCard({guide}:{guide:Guide}){
 const locale=useLocale()??"en",row=vi.get(guide.slug),t=catalogLabels(locale);
 return <Link className="card pad" href={`/guides/${guide.slug}`}><b><GuideTitle guide={guide}/></b><span translate="no" lang={locale}>{locale==="vi"&&row?row[2]:locale==="en"?guide.description:t[2]}</span></Link>
}

"use client";
import data from "@/data/bdsg-catalog-localization.json";
import displayNames from "@/data/bdsg-display-names.json";
import {useLocale} from "@/lib/useLocale";

type CatalogText = {kind:string; [key:string]:string|null|undefined};
const records = data.records as unknown as Record<string,CatalogText>;
export const localizationLabels = data.labels as Record<string,string[]>;
const descriptorKeys=data.title_descriptors.keys;
const descriptorRows=data.title_descriptors.rows as Record<string,string[]>;
export function catalogLabels(locale:string){return localizationLabels[locale]??localizationLabels.en}
export function localizedText(repo:string,locale:string){const row=records[repo.toLowerCase()];return {text:row?.[locale]??null,type:row?.[locale+"_type"]??null}}
export function localizedTitle(title:string,locale:string,repo?:string){
  if(locale==="en"||!repo||(displayNames as Record<string,string>)[repo.toLowerCase()]!==title)return title;
  const desc=descriptorRows[locale]??descriptorRows.en;
  // Only known, exact editorial title suffixes are translated. The product name and marks remain intact.
  const keys=descriptorKeys.map((v,i)=>({v,i})).sort((a,b)=>b.v.length-a.v.length);
  const key=keys.find(k=>title.endsWith(" "+k.v));
  return key?title.slice(0,-key.v.length)+desc[key.i]:title;
}
export function LocalizedAppTitle({title,repo}:{title:string;repo?:string}){
  const loc=useLocale()??"en",v=repo?localizedText(repo,loc):null;
  return <span translate="no" lang={loc} title={v?.text??undefined}>{localizedTitle(title,loc,repo)}</span>
}
export function CatalogDescription({repo,original,className}:{repo:string;original:string;className?:string}){
  const locale=useLocale()??"en",t=catalogLabels(locale),row=localizedText(repo,locale);
  // English-only publisher text can be read as written when no editorial English summary exists.
  // Uncertain multilingual original content remains clearly marked, always available on demand.
  const englishOriginal=locale==="en"&&!!original.trim()&&!/[\u0370-\u052f\u0590-\u0d7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/u.test(original);
  const type=row.text?row.type:englishOriginal?"publisher_original":original.trim()?"pending":"missing";
  const shown=row.text??(englishOriginal?original:original.trim()?t[2]:t[3]);
  // Legal publisher mark declarations are deliberately preserved verbatim and visible.
  const marker=original.indexOf("not affiliated or endorsed");
  const legal=marker>=0?original.slice(Math.max(0,original.lastIndexOf(". ",marker)+2)):null;
  return <div translate="no" lang={locale} data-catalog-repo={repo.toLowerCase()} data-localization={type??"pending"} data-localization-lang={locale}>
    {type==="editorial_overview"&&<span className="bdsg-localization-label">{t[0]}</span>}
    {type==="publisher_original"&&<span className="bdsg-localization-label">{t[4]}</span>}
    <p className={className}>{shown}</p>
    {legal&&shown!==original&&<p className="bdsg-localization-label" lang="en" data-original-legal-notice="true">{legal}</p>}
    {original.trim()&&shown!==original&&<details className="bdsg-original-description"><summary>{t[1]}</summary><p lang="und" dir="auto">{original}</p></details>}
  </div>
}
export function OriginalWriteup({children,kind="writeup"}:{children:React.ReactNode;kind?:"writeup"|"release"}){
  const locale=useLocale()??"en",t=catalogLabels(locale);
  return locale==="en"?<>{children}</>:<details className="bdsg-original-description" translate="no" lang={locale} data-original-content={kind}><summary>{kind==="release"?t[6]:t[5]}</summary><p>{t[2]}</p><div lang="und" dir="auto">{children}</div></details>
}

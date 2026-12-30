"use client";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {useLocale} from "@/lib/useLocale";
import {CatalogDescription,localizedText} from "./LocalizedCatalog";
import {sourceIndexUi} from "@/lib/bdsg-source-index-ui";
import data from "@/data/bdsg-source-repositories.json";
type SourceRow={repo_key:string;description:string;license:string;commit:string;developer_url:string|null;source_url:string;academy_url:string|null;academy_upcoming:boolean;software_url:string|null;developer_sync:"PUBLIC_VERIFIED"|"NOT_MIRRORED";source_commit?:string;source_license_url?:string;source_readme_url?:string};
const all=data as SourceRow[];
const PAGE_SIZE=50;
const canonicalId=(key:string)=>"source-"+key;
const fragment=(key:string)=>"#source-"+encodeURIComponent(key);
const directHref=(key:string)=>"?repo="+encodeURIComponent(key)+fragment(key);
const indexFor=(key?:string|null)=>all.findIndex(row=>row.repo_key===key);
type TargetRequest={id:string;fragment:string;seq:number};
export default function SourceRepositoryIndex({initialRepo=null}:{initialRepo?:string|null}){
  const locale=useLocale();const t=sourceIndexUi(locale);
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(()=>Math.max(0,Math.floor(indexFor(initialRepo)/PAGE_SIZE)));
  const [targetRequest,setTargetRequest]=useState<TargetRequest|null>(null);
  const frame=useRef<[number,number]>([0,0]);const seq=useRef(0);
  const cancelFrame=useCallback(()=>{cancelAnimationFrame(frame.current[0]);cancelAnimationFrame(frame.current[1]);frame.current=[0,0]},[]);
  const beginSearch=useCallback(()=>{cancelFrame();setTargetRequest(null)},[cancelFrame]);
  useEffect(()=>{
    const reveal=()=>{
      cancelFrame();
      setTargetRequest(null);
      const hash=window.location.hash;
      let key:string|null=initialRepo;
      if(hash){let id:string;try{id=decodeURIComponent(hash.slice(1))}catch{return};if(!id.startsWith("source-"))return;key=id.slice(7)}
      const pos=indexFor(key);if(pos<0||!key)return;
      setQuery("");setPage(Math.floor(pos/PAGE_SIZE));
      setTargetRequest({id:canonicalId(key),fragment:hash,seq:++seq.current});
    };
    const userSearch=(event:Event)=>{if(event.target instanceof Element&&event.target.closest(".bdsg-source-search"))beginSearch()};
    reveal();window.addEventListener("hashchange",reveal);
    document.addEventListener("pointerdown",userSearch,true);document.addEventListener("focusin",userSearch,true);
    return()=>{cancelFrame();window.removeEventListener("hashchange",reveal);document.removeEventListener("pointerdown",userSearch,true);document.removeEventListener("focusin",userSearch,true)};
  },[initialRepo,beginSearch,cancelFrame]);
  useEffect(()=>{
    if(!targetRequest)return;
    cancelFrame();
    frame.current[0]=requestAnimationFrame(()=>{frame.current[1]=requestAnimationFrame(()=>{
      if(window.location.hash!==targetRequest.fragment)return;
      const target=document.getElementById(targetRequest.id);if(!target)return;
      target.scrollIntoView({block:"start",behavior:"instant" as ScrollBehavior});target.focus({preventScroll:true});
    })});
    return cancelFrame;
  },[targetRequest,page,query,cancelFrame]);
  const norm=(v:string)=>v.normalize("NFKC").toLocaleLowerCase();
  const rows=useMemo(()=>{const q=norm(query.trim());return q?all.filter(row=>norm(row.repo_key+" "+row.description+" "+(localizedText(row.repo_key,locale??"en").text??"")+" "+row.license).includes(q)):all},[query,locale]);
  const pageCount=Math.max(1,Math.ceil(rows.length/PAGE_SIZE));
  const activePage=Math.min(page,pageCount-1);
  const visible=rows.slice(activePage*PAGE_SIZE,(activePage+1)*PAGE_SIZE);
  const changeQuery=(value:string)=>{beginSearch();setQuery(value);setPage(0)};
  const goPage=(value:number)=>{beginSearch();setPage(value);requestAnimationFrame(()=>document.querySelector(".bdsg-source-result")?.scrollIntoView({block:"start",behavior:"instant" as ScrollBehavior}))};
  const pager=(where:string)=><nav className="bdsg-source-pager" aria-label={t[19]+" "+where}>
    <button type="button" disabled={activePage===0} onClick={()=>goPage(activePage-1)}>{t[12]}</button>
    <span aria-live="polite">{t[14]} {activePage+1} / {pageCount}</span>
    <button type="button" disabled={activePage+1>=pageCount} onClick={()=>goPage(activePage+1)}>{t[13]}</button>
  </nav>;
  return <section className="sec bdsg-source-index" translate="no" data-source-total={all.length} data-source-result-count={rows.length} data-source-page={activePage+1} data-source-page-size={PAGE_SIZE}>
    <div className="sec-h"><h1>{t[0]}</h1><span className="bdsg-source-count">{all.length}</span></div>
    <p className="bdsg-source-notice">{t[1]}</p>
    <div className="bdsg-source-search"><label htmlFor="source-repo-query">{t[2]}</label><div><input id="source-repo-query" type="search" maxLength={120} value={query} onChange={e=>changeQuery(e.target.value)} placeholder={t[2]}/><button type="button" onClick={()=>changeQuery("")} disabled={!query}>{t[3]}</button></div></div>
    <p className="bdsg-source-result" aria-live="polite">{t[11]}: {rows.length} / {all.length}</p>
    {rows.length>PAGE_SIZE&&pager("1")}
    {!rows.length?<p className="empty" role="status">{t[4]}</p>:<ul className="bdsg-source-list">{visible.map(row=><li data-source-repo={row.repo_key} data-developer-sync={row.developer_sync} data-anchor-selected={targetRequest?.id===canonicalId(row.repo_key)?"true":undefined} id={canonicalId(row.repo_key)} tabIndex={-1} key={row.repo_key}>
      <h2><a href={row.developer_url||row.source_url} target="_blank" rel="noreferrer noopener">{row.repo_key}</a> <a className="bdsg-source-anchor" href={directHref(row.repo_key)} aria-label={t[0]+": "+row.repo_key}>#</a></h2>
      <CatalogDescription repo={row.repo_key} original={row.description} /><dl><div><dt>{t[5]}</dt><dd>{row.license}</dd></div><div><dt>{row.source_commit?t[18]:t[6]}</dt><dd><code>{row.source_commit||row.commit}</code></dd></div>{row.developer_url&&row.source_commit&&row.commit!==row.source_commit&&<div><dt>{t[6]}</dt><dd><code>{row.commit}</code></dd></div>}</dl>
      <nav aria-label={row.repo_key}>{row.developer_url?<a href={row.developer_url} target="_blank" rel="noopener noreferrer">BDSG Developer</a>:<span className="bdsg-source-pending" role="status">{t[15]}</span>}<a href={row.source_url} target="_blank" rel="noopener noreferrer">{t[7]}</a>{row.source_license_url&&<a href={row.source_license_url} target="_blank" rel="noopener noreferrer">{t[16]}</a>}{row.source_readme_url&&<a href={row.source_readme_url} target="_blank" rel="noopener noreferrer">{t[17]}</a>}{row.academy_url&&<a href={row.academy_url} target="_blank" rel="noopener noreferrer">{t[8]}{row.academy_upcoming?" · "+t[9]:""}</a>}{row.software_url&&<a href={row.software_url} target="_blank" rel="noopener noreferrer">{t[10]}</a>}</nav>
    </li>)}</ul>}
    {rows.length>PAGE_SIZE&&pager("2")}
  </section>;
}

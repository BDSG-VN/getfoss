"use client";
import {useEffect,useMemo,useState} from "react";
import {useLocale} from "@/lib/useLocale";
import {sourceIndexUi} from "@/lib/bdsg-source-index-ui";

import data from "@/data/bdsg-source-repositories.json";
export default function SourceRepositoryIndex(){
  const locale=useLocale();const t=sourceIndexUi(locale);
  const [query,setQuery]=useState("");
  // Canonical fragments deliberately use the literal owner/repo ID; URL encodes that exact key.
  useEffect(()=>{
    let first=0,second=0;
    const cancel=()=>{cancelAnimationFrame(first);cancelAnimationFrame(second);first=second=0};
    const reveal=()=>{
      cancel();
      const fragment=window.location.hash;
      let id:string;
      try{id=decodeURIComponent(fragment.slice(1))}catch{return}
      if(!id.startsWith("source-")||!data.some(row=>"source-"+row.repo_key===id))return;
      setQuery("");
      first=requestAnimationFrame(()=>{
        second=requestAnimationFrame(()=>{
          if(window.location.hash!==fragment)return;
          const target=document.getElementById(id);if(!target)return;
          target.scrollIntoView({block:"start",behavior:"instant" as ScrollBehavior});
          target.focus({preventScroll:true});
        });
      });
    };
    // A user who explicitly starts searching must not lose input focus to a pending fragment callback.
    const beginSearch=(event:Event)=>{
      if(event.target instanceof Element&&event.target.closest(".bdsg-source-search"))cancel();
    };
    reveal();
    window.addEventListener("hashchange",reveal);
    document.addEventListener("pointerdown",beginSearch,true);
    document.addEventListener("focusin",beginSearch,true);
    return()=>{
      cancel();
      window.removeEventListener("hashchange",reveal);
      document.removeEventListener("pointerdown",beginSearch,true);
      document.removeEventListener("focusin",beginSearch,true);
    };
  },[]);
  const norm=(v:string)=>v.normalize("NFKC").toLocaleLowerCase();
  const rows=useMemo(()=>{const q=norm(query.trim());return q?data.filter(row=>norm(row.repo_key+" "+row.description+" "+row.license).includes(q)):data},[query]);
  return <section className="sec bdsg-source-index" translate="no">
    <div className="sec-h"><h1>{t[0]}</h1><span className="bdsg-source-count">{data.length}</span></div>
    <p className="bdsg-source-notice">{t[1]}</p>
    <div className="bdsg-source-search"><label htmlFor="source-repo-query">{t[2]}</label><div><input id="source-repo-query" type="search" maxLength={120} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t[2]}/><button type="button" onClick={()=>setQuery("")} disabled={!query}>{t[3]}</button></div></div>
    <p className="bdsg-source-result" aria-live="polite">{t[11]}: {rows.length} / {data.length}</p>
    {!rows.length?<p className="empty" role="status">{t[4]}</p>:<ul className="bdsg-source-list">{rows.map(row=><li data-source-repo={row.repo_key} id={"source-"+row.repo_key} tabIndex={-1} key={row.repo_key}>
      <h2><a href={row.developer_url} target="_blank" rel="noreferrer noopener">{row.repo_key}</a> <a className="bdsg-source-anchor" href={"#source-"+encodeURIComponent(row.repo_key)} aria-label={t[0]+": "+row.repo_key}>#</a></h2>
      <p>{row.description}</p><dl><div><dt>{t[5]}</dt><dd>{row.license}</dd></div><div><dt>{t[6]}</dt><dd><code>{row.commit}</code></dd></div></dl>
      <nav aria-label={row.repo_key}><a href={row.developer_url} target="_blank" rel="noopener noreferrer">BDSG Developer</a><a href={row.source_url} target="_blank" rel="noopener noreferrer">{t[7]}</a>{row.academy_url&&<a href={row.academy_url} target="_blank" rel="noopener noreferrer">{t[8]}{row.academy_upcoming?" · "+t[9]:""}</a>}{row.software_url&&<a href={row.software_url} target="_blank" rel="noopener noreferrer">{t[10]}</a>}</nav>
    </li>)}</ul>}
  </section>;
}

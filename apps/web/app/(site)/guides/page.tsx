import {BDSGNotice} from "@/components/BDSGNotice";
import {GUIDES} from "@/lib/guides";
export const metadata={title:"BDSG App Store - Guides"};
export default function Page(){return <BDSGNotice kind="guides" guides={GUIDES.map(g=>({slug:g.slug,title:g.title}))}/>}
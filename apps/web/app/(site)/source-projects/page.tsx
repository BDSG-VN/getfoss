import supplemental from "@/data/bdsg-extra-catalog.json";
import {catalogGet} from "@/lib/catalog";
import {Grid} from "@/components/AppTile";
import type {App} from "@/lib/github";
import {SourceProjectNotice} from "@/components/SourceProjectNotice";
export const metadata={title:"BDSG Software"};
export default function Page(){const apps=supplemental.map(a=>catalogGet(a.fullName)).filter((a):a is App=>!!a);return <section className="sec"><div className="sec-h"><h1>BDSG Software ({apps.length})</h1></div><p>Official publisher projects; installer availability is shown on each app page.</p><Grid apps={apps}/></section>}
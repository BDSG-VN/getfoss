"use client";
import Link from "@/components/Link";
import {useLocale} from "@/lib/useLocale";
import {localDocs} from "@/lib/bdsg-docs";
type Guide={slug:string,title:string};
export function BDSGNotice({kind,guides,guide}:{kind:"about"|"terms"|"privacy"|"guides",guides?:Guide[],guide?:Guide}){
const lang=useLocale()??"en", d=localDocs(lang);
const title=kind==="about"?d.aboutTitle:kind==="terms"?d.termsTitle:kind==="privacy"?d.privacyTitle:d.helpTitle;
const content=kind==="about"?d.about:kind==="terms"?d.terms:kind==="privacy"?d.privacy:d.help;
return <article className="prose" translate="no"><h1>{title}</h1><p>{content}</p>
{guide&&<section><h2 lang="en">{guide.title}</h2><p lang="en">Check the publisher’s official documentation and release notes before proceeding. Use a compatible package and do not disable system security controls.</p></section>}
{guides&&<ul>{guides.map(g=><li key={g.slug}><Link href={"/guides/"+g.slug} lang="en">{g.title}</Link></li>)}</ul>}
<p><a href="https://bdsg.vn/privacy">{d.privacyLink}</a> · <a href="https://bdsg.vn/company/support">{d.support}</a></p>
{kind==="about"&&<section><h2>{d.notices}</h2><p lang="en">This application incorporates the MIT-licensed GetFoss project by Nitheesh Rajendran / Setups Works. <a href="/open-source-license.txt">Copyright and MIT license</a> · <Link href="/publisher-icon-notices">Publisher icon notices</Link> · <a href="https://github.com/BDSG-VN/getfoss">BDSG source fork</a> · <a href="https://github.com/nitheeshdr/getfoss">Upstream</a>.</p></section>}
</article>}
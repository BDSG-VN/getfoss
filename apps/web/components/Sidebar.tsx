"use client";
import Link from "@/components/Link";
import { useBarePath, useLocale } from "@/lib/useLocale";
import { sourceIndexUi } from "@/lib/bdsg-source-index-ui";
import { useState } from "react";
import { Icon } from "./Icon";

export const LogoMark = ({ size = 36 }: { size?: number }) => (<img src="/bdsg-symbol.svg" alt="BDSG" style={{width:size,height:size,objectFit:"contain"}} />);

const ITEMS = [
  { href: "/platform/android", icon: "android", label: "Android", rail: true },
  { href: "/platform/ios", icon: "ios", label: "iOS", rail: true },
  { href: "/platform/windows", icon: "windows", label: "Windows" },
  { href: "/platform/macos", icon: "macos", label: "macOS" },
  { href: "/platform/linux", icon: "linux", label: "Linux" },
  { href: "/platform/web", icon: "web", label: "Web" },
  { href: "/command-line", icon: "terminal", label: "Command line" },
  { href: "/agent-skills", icon: "sparkle", label: "AI agent skills" },
  { href: "/guides", icon: "book", label: "Guides" },
];

export function Sidebar() {
  const path = useBarePath();
  const sourceLabel = sourceIndexUi(useLocale())[0];
  const [mob, setMob] = useState(path.startsWith("/platform/android") || path.startsWith("/platform/ios"));
  const on = (p: string) => path === p;
  return (
    <aside className="side">
      <Link className="brand" href="/" aria-label="BDSG App Store">
        <img src="/bdsg-logo.svg" alt="BDSG" width={100} height={32} style={{objectFit:"contain"}}/>
        <span className="brand-t" translate="no">App Store</span>
      </Link>
      <nav aria-label="Platforms">
        <Link href="/" className={"nav-i" + (on("/") ? " active" : "")}><Icon n="home" /><span className="lbl">Discover</span></Link>

        {/* desktop: expandable Mobile group */}
        <button className={"nav-i desk" + (mob ? " open" : "")} onClick={() => setMob(!mob)} aria-expanded={mob}>
          <Icon n="mobile" /><span className="lbl">Mobile</span><span className="ch"><Icon n="chevron" size={20} /></span>
        </button>
        <div className={"sub desk" + (mob ? " open" : "")}>
          <Link href="/platform/android" className={on("/platform/android") ? "active" : ""}>Android</Link>
          <Link href="/platform/ios" className={on("/platform/ios") ? "active" : ""}>iOS</Link>
        </div>

        {/* rail / bottom bar: flat items */}
        {ITEMS.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={"nav-i" + (it.rail ? " flat" : "") + (on(it.href) || (it.href === "/community" && path.startsWith("/community/")) ? " active" : "")}
          >
            <Icon n={it.icon} /><span className="lbl">{it.label}</span>
          </Link>
        ))}
        <Link href="/source-repositories" className={"nav-i" + (on("/source-repositories") ? " active" : "")} aria-current={on("/source-repositories")?"page":undefined} aria-label={sourceLabel}><Icon n="code" /><span className="lbl" translate="no">{sourceLabel}</span></Link>
        <Link href="/categories" className={"nav-i" + (on("/categories") ? " active" : "")}><Icon n="fa-list" /><span className="lbl">Categories</span></Link>


      </nav>
      <div className="foot">
        <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a> , <Link href="/guides">Guides</Link> , <Link href="/about">About</Link> , <Link href="/privacy">Privacy</Link> , <Link href="/terms">Terms</Link></div>
    </aside>
  );
}

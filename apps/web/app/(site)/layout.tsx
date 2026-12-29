import Link from "@/components/Link";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ToTop } from "@/components/ToTop";
import { MobileNav } from "@/components/MobileNav";
import { JsonLd } from "@/components/JsonLd";
import { siteSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { Analytics } from "@/components/Analytics";
import { StarPrompt } from "@/components/StarPrompt";
import { Translator } from "@/components/Translator";
import { SponsorBar } from "@/components/SponsorBar";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteSchema()} />
      <Sidebar />
      <main className="wrap">

        <Header repo={SITE.developerSourceRepo} />
        {children}
        <footer className="site-foot">
          <Link href="/categories">Categories</Link><a href="https://developer.bdsg.vn/">BDSG Developer</a><a href="https://github.com/BDSG-VN/getfoss">Source fork (MIT)</a><Link href="/about">About</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms</Link>
        <p>Phát triển từ GetFoss (MIT) của Nitheesh Rajendran và Setups Works. Các mô tả gốc chưa dịch vẫn giữ nguyên.</p></footer>
      </main>
      <MobileNav />
      <ToTop /><Translator />



    </>
  );
}

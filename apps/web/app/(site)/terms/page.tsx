import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/terms" }, description: "Terms for using GetFoss, including the download disclaimer and removal requests.", title: "Terms of use" };

export default function Terms() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "WebPage", name: "Terms of use", url: abs("/terms") }, breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Terms", path: "/terms" }])]} />
      <h1>Terms of use</h1>
      <p className="lead">By using GetFoss you agree to these terms. Last updated {SITE.updated}.</p>

      <h2>What GetFoss is</h2>
      <p>GetFoss is a directory of open-source software published on GitHub. It hosts no installers: download links point to files published by each project.</p>

      <h2>No warranty</h2>
      <p>GetFoss does not audit or endorse the apps it lists. Some files are scanned for known malware, and a clean result is not a promise that an app is safe. Software and information are provided “as is”, without warranty. Check the project and its source before installing, and use it at your own risk. To the extent the law allows, GetFoss is not liable for loss or damage from using listed software or linked sites.</p>

      <h2>Licenses and trademarks</h2>
      <p>Each app is licensed by its own authors, and its license governs your use of it. Names, icons, screenshots and trademarks belong to their owners. A listing doesn’t imply any affiliation.</p>

      <h2>Removal and copyright requests</h2>
      <p>If a listing infringes your rights or you want it removed, <Link href="/contact">contact us</Link> with the page address and the reason.</p>

      <h2 id="community">Reviews and community posts</h2>
      <p>Posts are the opinions of the people who wrote them, not of GetFoss. When you post, you keep your rights to the text and allow GetFoss to show, translate and store it on the website and in the app.</p>
      <ul>
        <li>Write from your own experience. Say so if you made the app or work on it. Fake or paid reviews are removed.</li>
        <li>No insults, hate, threats or harassment.</li>
        <li>No advertising, spam, malware, piracy, or adult or illegal content.</li>
        <li>Don’t post anyone’s personal details, including your own.</li>
        <li>Don’t copy text you have no right to share.</li>
      </ul>
      <p>Posts are checked automatically, and some are held back. We may refuse, hide or remove any post, close a discussion, or block people who break these rules. To report a post, use the Report button under it or <Link href="/contact">contact us</Link>.</p>

      <h2>Sponsored listings and ads</h2>
      <p>Paid placements are labelled “Sponsored”. Advertisements come from third parties, and their content is their own.</p>

      <h2>Sponsorships</h2>
      <p>GetFoss is run by Setups Works. Sponsorships are optional one-time payments processed by Razorpay. They buy no product, service or listing. See the <Link href="/refund">cancellation and refund policy</Link>.</p>

      <h2>Changes</h2>
      <p>We may update these terms; continued use means you accept the current version.</p>
    </article>
  );
}

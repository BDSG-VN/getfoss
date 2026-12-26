import { AdSense } from "@/components/AdSense";
import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo";
import { Grid } from "@/components/AppTile";
import { MoreGrid } from "@/components/MoreGrid";
import { Advice } from "@/components/Advice";
import { catalogPlatform } from "@/lib/catalog";
import { appsLabel, PLATFORMS, PLATFORM_ORDER, isPlatform } from "@/lib/platforms";

export const revalidate = 3600; // admin changes show up at once: the admin actions revalidate
export const dynamicParams = false;
export const generateStaticParams = () => PLATFORM_ORDER.map((slug) => ({ slug }));

const BLURB: Record<string, string> = {
  android: "Free, open-source Android apps with direct APK downloads. Privacy-friendly alternatives, no Play Store account needed.",
  ios: "Open-source iOS apps and IPA downloads from GitHub releases.",
  windows: "Free, open-source Windows apps: installers (.exe, .msi) straight from each project's GitHub releases.",
  macos: "Free, open-source macOS apps: .dmg and .pkg downloads straight from each project's GitHub releases.",
  linux: "Free, open-source Linux apps: AppImage, .deb, .rpm, Flatpak and Snap downloads from GitHub releases.",
  web: "Self-hosted and web apps you can run on your own server: open-source alternatives to SaaS.",
};

const GUIDE: Record<string, string[]> = {
  android: ["Download the .apk and open it. Android will ask you to allow installs from your browser; allow it for this install, then switch it off again.", "If several files are offered, arm64-v8a suits most phones made in recent years. A “universal” APK runs on any of them but is larger."],
  ios: ["iPhones and iPads don’t install .ipa files directly. You need a sideloading tool and an Apple ID, or an alternative marketplace where your region allows one.", "Apps signed with a free Apple ID expire after a few days and must be refreshed, so check the project’s own instructions first."],
  windows: ["Run the .exe or .msi installer, or unzip a portable build. SmartScreen may warn about unsigned open-source apps; confirm the file came from the project’s release page before continuing.", "Most PCs need the x64 file. Choose arm64 only for Windows on Arm devices."],
  macos: ["Open the .dmg and drag the app to Applications, or run the .pkg installer. Apps that aren’t notarized are blocked at first launch; allow them under System Settings → Privacy & Security.", "Pick arm64 (Apple silicon) for M-series Macs and x64 for Intel Macs."],
  linux: ["AppImage files run on most distributions: mark the file executable and open it. Use .deb on Debian and Ubuntu, .rpm on Fedora and openSUSE, or Flatpak or Snap where offered.", "Packages from your distribution’s repository update automatically; files downloaded from a release page usually don’t."],
  web: ["Self-hosted apps run on your own server or computer, usually with Docker. Read the project’s install guide and check its hardware needs.", "You are responsible for updates, backups and security, so don’t expose a service to the internet without authentication and HTTPS."],
};

const CHOOSE: Record<string, { h: string; p: string }[]> = {
  android: [
    { h: "Keeping apps up to date", p: "An app installed from an APK does not update through Google Play. Open its page here again, use the GetFoss app, or follow the project’s releases on GitHub. Android only accepts an update signed with the same key, so stay with the source you installed from first." },
    { h: "Check the permissions", p: "Look at what an app asks for when you first open it. A torch that wants your contacts is a warning sign; a backup app that wants your files is not. You can take a permission back later in Android’s settings." },
  ],
  ios: [
    { h: "Is there an App Store version?", p: "Many open-source iOS projects are also on the App Store. That version updates itself and does not expire, so it is the better choice for most people. An IPA file is mainly useful for testing, or for apps Apple does not accept." },
    { h: "What sideloading costs you", p: "Expect to refresh the app regularly, and expect some features, such as push notifications, to be missing when the app is signed with your own free account." },
  ],
  windows: [
    { h: "Installer or portable", p: "An installer adds the app to the Start menu and usually offers a clean way to remove it. A portable ZIP leaves the system alone and can live on a USB stick, but you update it by hand." },
    { h: "Updating later", p: "Some apps check for new versions themselves. For the others, a package manager such as winget or Scoop can update many programs with one command, if the project is listed there." },
  ],
  macos: [
    { h: "Why so many warnings?", p: "Apple charges developers a yearly fee to sign and notarize apps, and small volunteer projects often skip it. A warning therefore does not prove that something is wrong. It does mean Apple has not checked the file, so be sure of where it came from." },
    { h: "Homebrew", p: "If you install many tools, Homebrew keeps them in one list and updates them together. App pages here show the command when the project documents one." },
  ],
  linux: [
    { h: "Look in your distribution first", p: "If your package manager already has the app, that version is tested with your system and updates with everything else. Take a release file when you need a newer version or the app is not packaged." },
    { h: "Match the processor", p: "Files marked amd64 or x86_64 are for most PCs. Files marked arm64 or aarch64 are for ARM machines such as a Raspberry Pi. The wrong one simply won’t start." },
  ],
  web: [
    { h: "Is it worth hosting?", p: "Hosting gives you control over the data and often saves a subscription. In return you take care of updates and backups. If a project offers a paid hosted version, using that supports its developers and saves you the work." },
    { h: "Try it on your own computer first", p: "Start the app with Docker on your laptop, use it for a few days, and only then move it to a server. Deleting an experiment is easier than migrating a service that people already use." },
  ],
};

const READ: Record<string, string[]> = {
  android: ["install-android-apk-from-github", "android-app-sources-compared", "verify-download-checksum-sha256"],
  ios: ["sideload-ios-apps-ipa", "is-this-open-source-project-maintained"],
  windows: ["windows-installers-exe-msi-portable", "windows-smartscreen-and-macos-gatekeeper-warnings"],
  macos: ["macos-dmg-pkg-homebrew-explained", "windows-smartscreen-and-macos-gatekeeper-warnings"],
  linux: ["linux-package-formats-explained", "verify-download-checksum-sha256"],
  web: ["self-hosting-for-beginners", "docker-compose-self-hosting-basics", "back-up-self-hosted-apps"],
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!isPlatform(slug)) return {};
  return {
    title: `Open-source ${appsLabel(slug)}`,
    description: BLURB[slug],
    alternates: { canonical: `/platform/${slug}` },
    openGraph: { type: "website", url: `/platform/${slug}`, title: `Open-source ${appsLabel(slug)}`, description: BLURB[slug], images: ["/og.png"] },
  };
}

export default async function PlatformPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isPlatform(slug)) notFound();
  await ensureRuntime();
  const apps = catalogPlatform(slug, 2000);
  return (
    <>
      <JsonLd data={[itemListSchema(`Open-source ${appsLabel(slug)}`, apps, `/platform/${slug}`), breadcrumbSchema([{ name: "Home", path: "/" }, { name: PLATFORMS[slug].label, path: `/platform/${slug}` }])]} />
      <AdSense />
      <nav className="crumbs"><a href="/">Home</a><span>/</span><span className="cur">{PLATFORMS[slug].label}</span></nav>
      <section className="sec" style={{ marginTop: 24 }}>
        <div className="sec-h"><h1>{appsLabel(slug)}</h1><span style={{ fontSize: 14 }}>{apps.length} apps</span></div>
        <p className="cat-sub">{BLURB[slug]}</p>
        {apps.length ? <MoreGrid apps={apps} platform={slug} /> : <Grid apps={apps} platform={slug} />}
      </section>
      <Advice title={`Installing apps on ${slug === "web" ? "your own server" : PLATFORMS[slug].label}`} points={CHOOSE[slug]} apps={apps} guides={READ[slug]}>
        {GUIDE[slug].map((t) => <p key={t}>{t}</p>)}
      </Advice>
    </>
  );
}

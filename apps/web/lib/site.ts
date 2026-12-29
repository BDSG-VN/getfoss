/** Fill these in before launch. Empty values are hidden from the UI. */
export const SITE = {
  name: "BDSG App Store",
  /** Public origin, no trailing slash. Set NEXT_PUBLIC_SITE_URL in production (used by sitemap, canonicals, schema). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://apps.bdsg.vn" : "http://localhost:3000")).replace(/\/$/, ""),
  tagline: "Free and open-source apps for Android, iOS, Windows, macOS, Linux and the web",
  /** e.g. "https://github.com/your-org/getfoss": enables the "open an issue" links */
  repo: "https://github.com/BDSG-VN/getfoss",
  /** Verified maintained public BDSG source branch; GitHub repo remains for its existing APIs. */
  developerSourceRepo: "https://developer.bdsg.vn/BDSG/getfoss/src/branch/codex/bdsg-getfoss-native-20locales-20261230",
  /** public contact address */
  email: "",
  updated: "27 December 2026",
  /** Our own apps: first in lists and picks, in this order. */
  ownApps: [] as string[],
  /** Products built by Setups Works / its maintainers: always in the sitemap, even before they meet the catalog's star bar. */
  products: [] as string[],
};

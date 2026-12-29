# BDSG OS Store public read API

Production host, after deployment QA: https://apps.bdsg.vn. No login required for browse endpoints.

- GET /api/v1/store/catalog?platform=bdsg-os&limit=24&page=1&q=... (also linux, android, ios, windows, macos, web, zalo). Returns schema bdsg.store.catalog.v1: source_projects (intro_only true, installable false), released_apps (only RELEASED from Developer, release_details_url, automatic_install false), developer_available, source_total/page/limit, next_cursor for Developer. Source projects only provide recognized metadata and official URLs, never a runnable package.
- GET /api/v1/apps/search?q=&platform=linux|bdsg-os&limit=24&cursor= — schema bdsg.apps.v1. 503 if Developer API unavailable.
- GET /api/v1/apps/{slug}/releases — schema bdsg.apps.v1; exact first-party download URL, version/platform/architecture/positive byte length/SHA256 lower64/published_at/status RELEASED. Unknown, review, draft or no verified release 404. Each release trust object is checksum:developer-verified, signature:not-verified, policy:manual-download-only, automatic_install:false. Safe downloads are voluntary; verify checksum locally. SHA256 alone is NOT signer authenticity, package compatibility or execution approval.
- GET /api/v1/health — public service status/config flags without credentials.

OS integration: launch the official Store and browse read-only. Never execute or auto-install from an intro, external URL, checksum-only release, unsigned artifact, generic source snapshot, unrecognized architecture, or untrusted signature. Signed compatible package consent and an independently configured trust root are future separately verified work. No wallet, financial, arbitrary developer code execution, or production data access is part of this Store.


Native catalog alignment: all 679 prior records are retained; 87 additional actual native-web product introductions are added. Optional native_detail_url points at the exact public native web product page, version/platform_evidence/compatibility_note/publisher_file_metadata are informational source metadata only. Publisher_file_metadata never includes direct download URLs and installable is false. Linux labels reflect publisher platform metadata or documented/isolated Linux use, not signed BDSG OS compatibility. No source row is an installable release. The explicit BDSG OS filter remains empty until a separately approved verified signed package exists.

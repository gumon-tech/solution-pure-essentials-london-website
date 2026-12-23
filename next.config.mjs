// next.config.mjs
import { fileURLToPath } from "node:url";
import { clickSettings, consentVersion } from "./scripts/lib/consent-version.mjs";

const repo = process.env.NEXT_PUBLIC_REPO_NAME || "";
const isProd = process.env.NODE_ENV === "production";

// Ad click reference (lib/clickref.ts) and the version of the consent words. The values live in lib/site.ts googleAds.
const root = fileURLToPath(new URL(".", import.meta.url));
const click = clickSettings(root);
if (!/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._~\/-]+$/.test(click.endpoint)) {
  throw new Error(`next.config.mjs: googleAds.clickEndpoint "${click.endpoint}" is not an https URL with a path`);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true,
  basePath: isProd && repo ? `/${repo}` : "",
  assetPrefix: isProd && repo ? `/${repo}/` : "",
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_CLICK_REF_ENDPOINT: click.endpoint,
    NEXT_PUBLIC_CLICK_REF_SITE: click.siteId,
    NEXT_PUBLIC_CLICK_KEEP_DAYS: String(click.keepDays),
    NEXT_PUBLIC_CONSENT_VERSION: consentVersion(root),
  },
};

export default nextConfig;

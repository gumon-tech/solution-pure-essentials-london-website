#!/usr/bin/env node
// Ad click reference (lib/clickref.ts): the notice says what the code does, this is the clinic's own bot, and nothing of
// it is in the HTML. Runs in `npm run check` on out/. The behaviour is proved in a browser by scripts/check-click-browser.mjs.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { SECTIONS, clickSettings, consentVersion, noticeSection } from "./lib/consent-version.mjs";

const problems = [];
const need = (ok, message) => ok || problems.push(message);
const { endpoint, siteId, keepDays, retention, logRetention } = clickSettings(".");
const cv = consentVersion(".");

need(siteId === "pel", `lib/site.ts: siteId is "${siteId}", not this clinic's shop id "pel"`);
need(new URL(endpoint).hostname === "pel-bot.gumon.io", `lib/site.ts: clickEndpoint ${endpoint} is not this clinic's bot`);

const notice = noticeSection(".", SECTIONS[1]);
const store = /CLICK_STORE_KEY = "([^"]+)"/.exec(readFileSync("lib/clickstore.ts", "utf8"))?.[1];
for (const words of [`for up to ${keepDays} days`, `After ${keepDays} days`, `under the name ${store}`, retention, logRetention, "does not send the click reference, your messages or your bookings to Google"]) {
  need(notice.includes(words), `content/legal/privacy.md, "${SECTIONS[1]}": lacks "${words}"`);
}
need(noticeSection(".", SECTIONS[0]).includes("so that Google can show you adverts that suit you"), `content/legal/privacy.md, "${SECTIONS[0]}": does not say that Google can personalise adverts (lib/consent.ts grants ad_personalization)`);
const banner = JSON.parse(readFileSync("lib/consent-text.json", "utf8"));
for (const words of [`for up to ${keepDays} days`, "click reference", "booking system", "only do this if you accept", "so that Google can show you adverts that suit you"]) {
  need(banner.text.includes(words), `lib/consent-text.json: the banner lacks "${words}"`);
}

const files = readdirSync("out", { recursive: true }).map((f) => path.join("out", String(f)));
const chunks = files.filter((f) => f.endsWith(".js") && readFileSync(f, "utf8").includes("clickref-v1|"));
need(chunks.length === 1, `out: ${chunks.length} scripts hold the click reference code, expected 1`);
need(files.some((f) => f.endsWith(".js") && readFileSync(f, "utf8").includes(cv)), `out: consent version ${cv} is not in the built scripts`);
for (const f of files.filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(f, "utf8");
  need(!html.includes(endpoint), `${f}: the bot address is in the HTML`);
  for (const c of chunks) need(!html.includes(path.basename(c)), `${f}: loads the click reference code on every visit; it must load only on an ad visit`);
}

for (const p of problems) console.error(`FAIL ${p}`);
if (problems.length) process.exit(1);
console.log(`check-click-ref: ok (consent version ${cv})`);

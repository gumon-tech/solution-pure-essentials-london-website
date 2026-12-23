#!/usr/bin/env node
// Proves the ad click reference (lib/clickref.ts) in a real browser, phone and desktop, against a served export or the live
// site: Accept, Reject, a choice made earlier, the bot failing or slow, no click id. Exits 1 on any mismatch.
// Every request to the bot, Google and WhatsApp is caught here, so no test click leaves the machine. Click ids are made up.
//
// Usage: CHECK_CLICK_URL=http://localhost:4737 [CHECK_CLICK_SHOTS=dir] [CHECK_CLICK_DEVICE=phone|desktop] node scripts/check-click-browser.mjs
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { clickSettings, consentVersion } from "./lib/consent-version.mjs";

const BASE = (process.env.CHECK_CLICK_URL || "http://localhost:4737").replace(/\/$/, "");
const SHOTS = process.env.CHECK_CLICK_SHOTS;
const { endpoint, keepDays } = clickSettings(".");
const CV = consentVersion(".");
const ID = "TEST_made-up-click-0001";
const ID2 = "TEST_made-up-click-0002";
const DAY = 86_400_000;
const GOOGLE = /googletagmanager\.com|googleadservices\.com|doubleclick\.net|google\.[a-z.]+\/(pagead|ccm|rmkt)/;
const ALPHABET = "23456789BCDFGHJKMNPQRSTVWXZ";
const codeFor = (id, kind = "gclid") =>
  [...createHash("sha256").update(`clickref-v1|pel|${kind}|${id}`).digest().subarray(0, 8)].map((b) => ALPHABET[b % 27]).join("");

let bad = 0;
let checks = 0;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();

for (const [device, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1440, height: 900 }]]) {
  if (process.env.CHECK_CLICK_DEVICE && process.env.CHECK_CLICK_DEVICE !== device) continue;
  const ok = (name, pass, got) => {
    checks++;
    if (!pass) bad++;
    console.log(`${pass ? "ok  " : "FAIL"} ${device} | ${name}${pass ? "" : ` | got ${JSON.stringify(got)}`}`);
  };
  /** A new visitor. bot: how the bot answers. */
  const visitor = async (bot = "204") => {
    const context = await browser.newContext({ viewport, isMobile: device === "phone", hasTouch: device === "phone" });
    const v = { context, posts: [], google: [], errors: [] };
    await context.route(GOOGLE, (r) => (v.google.push(r.request().url()), r.abort()));
    await context.route(/wa\.me|whatsapp\.com/, (r) => r.fulfill({ contentType: "text/html", body: "whatsapp" }));
    await context.route(endpoint, async (r) => {
      v.posts.push({ body: JSON.parse(r.request().postData()), type: r.request().headers()["content-type"] });
      if (bot === "down") return r.abort();
      if (bot === "slow") await new Promise((done) => setTimeout(done, 8000));
      return r.fulfill({ status: Number(bot) || 204 }).catch(() => {});
    });
    v.page = await context.newPage();
    v.page.on("pageerror", (e) => v.errors.push(String(e)));
    v.open = async (path) => {
      await v.page.goto(BASE + path, { waitUntil: "load" });
      await v.page.waitForTimeout(700);
    };
    v.answer = async (name) => {
      await v.page.getByRole("button", { name, exact: true }).click();
      await v.page.waitForTimeout(500);
    };
    v.banner = () => v.page.getByRole("dialog", { name: "Cookies" }).isVisible();
    v.tags = () =>
      v.page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="https://wa.me/"]')].map((a) => /\[web-[^\]]*\]$/.exec(new URL(a.href).searchParams.get("text"))?.[0]))]);
    v.stored = () => v.page.evaluate(() => JSON.parse(localStorage.getItem("ads-click")));
    /** Presses the first WhatsApp button a visitor can see; returns the message WhatsApp opened with and how long it took. */
    v.press = async () => {
      const link = v.page.locator('a[href^="https://wa.me/"]:visible').first();
      const start = Date.now();
      const [tab] = await Promise.all([context.waitForEvent("page", { timeout: 5000 }), link.click()]);
      await tab.waitForLoadState("domcontentloaded");
      const ms = Date.now() - start;
      const text = new URL(tab.url()).searchParams.get("text");
      await tab.close();
      await v.page.waitForTimeout(200);
      return { text, ms };
    };
    v.shot = async (name) => SHOTS && (await v.page.screenshot({ path: `${SHOTS}/${device}-${name}.png` }));
    return v;
  };
  const only = (tags, tag) => tags.length === 1 && tags[0] === tag;
  const plain = (tags) => tags.length > 0 && tags.every((t) => /^\[web-(?!AD)[A-Z]{1,2}\]$/.test(t));
  const coded = `[web-AD-${codeFor(ID)}]`;

  {
    const v = await visitor();
    await v.open(`/?gclid=${ID}`);
    await v.shot("1-banner");
    ok("ad visit before a choice: [web-AD], nothing stored or sent", only(await v.tags(), "[web-AD]") && !(await v.stored()) && !v.posts.length && !v.google.length, [await v.tags(), await v.stored(), v.posts]);
    const reachable = await v.page.evaluate(() => {
      const top = (el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      };
      const buttons = [...document.querySelectorAll('[role="dialog"] button')].filter((b) => /^(Accept|Reject)$/.test(b.textContent));
      return buttons.length === 2 && buttons.every(top) && [...document.querySelectorAll('a[href^="https://wa.me/"]')].some((a) => a.offsetParent !== undefined && a.getClientRects().length && top(a));
    });
    ok("banner open: Accept, Reject and a WhatsApp button are all in reach", reachable, reachable);
    ok("before a choice: WhatsApp opens", (await v.press()).text?.endsWith(" [web-AD]") && !v.posts.length, v.posts);
    await v.answer("Accept");
    await v.shot("2-accepted");
    ok("Accept: every button carries the code", only(await v.tags(), coded), await v.tags());
    const s = await v.stored();
    ok("Accept: click kept in the browser, nothing else in it", s?.id === ID && s.kind === "gclid" && Object.keys(s).length === 3, s);
    const p = await v.press();
    ok("Accept: WhatsApp opens with the code", p.text?.endsWith(` ${coded}`), p);
    const b = v.posts[0]?.body ?? {};
    ok("Accept: one POST with the agreed fields", v.posts.length === 1 && v.posts[0].type.startsWith("text/plain") && b.v === 1 && b.site === "pel" && b.code === codeFor(ID) && b.kind === "gclid" && b.id === ID && /^[A-Z]{1,2}$/.test(b.surface) && b.surface !== "AD" && b.landed === s.at && b.cv === CV && b.consent?.ad_user_data === "granted" && Object.keys(b).length === 9, v.posts);
    await v.press();
    ok("second press: no second POST", v.posts.length === 1, v.posts.length);
    await v.page.evaluate(() => document.querySelector('a[href$="/treatments/"]').click());
    await v.page.waitForURL("**/treatments/");
    await v.page.waitForTimeout(700);
    ok("another page in the site: still the code", only(await v.tags(), coded), await v.tags());

    await v.open("/contact/");
    ok("already accepted, later visit: no banner, same code", !(await v.banner()) && only(await v.tags(), coded), await v.tags());
    await v.press();
    ok("later visit: sent again with the first arrival time", v.posts.length === 2 && v.posts[1].body.landed === s.at, v.posts);
    await v.open(`/?gclid=${ID2}`);
    ok("a newer ad click replaces it", (await v.stored())?.id === ID2 && only(await v.tags(), `[web-AD-${codeFor(ID2)}]`), await v.stored());

    await v.open("/contact/");
    await v.page.getByRole("button", { name: "Cookie Settings" }).click();
    ok("Cookie Settings: banner opens, the choice still stands", (await v.banner()) && !!(await v.stored()), null);
    const sent = v.posts.length;
    await v.answer("Reject");
    const denied = await v.page.evaluate(() => [...window.dataLayer].filter((e) => e[0] === "consent" && e[1] === "update").pop()?.[2]?.ad_storage);
    ok("change to Reject: click deleted, own tags back, Google tag told", !(await v.stored()) && plain(await v.tags()) && denied === "denied", [await v.tags(), denied]);
    ok("after Reject: WhatsApp opens, nothing sent", /\[web-[A-Z]{1,2}\]$/.test((await v.press()).text) && v.posts.length === sent, v.posts.length);
    ok("no page errors", !v.errors.length, v.errors);
    await v.context.close();
  }
  {
    const v = await visitor();
    await v.open(`/?gclid=${ID}`);
    await v.answer("Reject");
    await v.shot("3-rejected");
    const p = await v.press();
    ok("Reject: WhatsApp opens with [web-AD]", p.text?.endsWith(" [web-AD]"), p);
    ok("Reject: nothing stored, sent or loaded from Google", !(await v.stored()) && !v.posts.length && !v.google.length, [v.posts, v.google]);
    await v.open(`/treatments/?gclid=${ID2}`);
    const q = await v.press();
    ok("already rejected, new ad click: no banner, works, nothing sent", !(await v.banner()) && q.text?.endsWith(" [web-AD]") && !(await v.stored()) && !v.posts.length && !v.google.length, q);
    await v.context.close();
  }
  for (const choice of ["granted", "denied"]) {
    const v = await visitor();
    await v.open("/contact/");
    await v.page.evaluate((c) => localStorage.setItem("pel-consent", JSON.stringify({ v: 1, choice: c, at: "2026-12-20T10:00:00.000Z" })), choice);
    await v.open(`/?gclid=${ID}`);
    const p = await v.press();
    ok(`"${choice}" given to the old words: asked again, works, nothing sent`, (await v.banner()) && p.text?.endsWith(" [web-AD]") && !v.posts.length && !v.google.length && !(await v.stored()), [p, v.posts]);
    await v.answer("Accept");
    ok(`"${choice}" given to the old words, then Accept: the code`, only(await v.tags(), coded), await v.tags());
    await v.context.close();
  }
  for (const bot of ["500", "404", "down", "slow"]) {
    const v = await visitor(bot);
    await v.open(`/?gclid=${ID}`);
    await v.answer("Accept");
    const p = await v.press();
    const again = await v.press();
    ok(`bot ${bot}: WhatsApp opens at once, twice (${p.ms} ms)`, p.text?.endsWith(` ${coded}`) && again.text?.endsWith(` ${coded}`) && p.ms < 3000 && v.posts.length === 1 && !v.errors.length, [p, again, v.errors]);
    await v.context.close();
  }
  for (const [name, path, tag] of [
    ["no click id", "/", null],
    ["malformed click id", "/?gclid=TEST", "[web-AD]"],
    ["utm only", "/?utm_source=google&utm_medium=cpc", "[web-AD]"],
  ]) {
    const v = await visitor();
    await v.open(path);
    await v.answer("Accept");
    const p = await v.press();
    const tags = await v.tags();
    ok(`${name}: usual tag, nothing stored or sent`, (tag ? only(tags, tag) : plain(tags)) && !!p.text && !(await v.stored()) && !v.posts.length, [tags, v.posts]);
    await v.context.close();
  }
  for (const kind of ["gbraid", "wbraid"]) {
    const v = await visitor();
    await v.open(`/?${kind}=${ID}`);
    await v.answer("Accept");
    await v.press();
    ok(`${kind}: its own code and one POST`, only(await v.tags(), `[web-AD-${codeFor(ID, kind)}]`) && v.posts.length === 1 && v.posts[0].body.kind === kind, v.posts);
    await v.context.close();
  }
  {
    const v = await visitor();
    await v.open(`/?gclid=${ID}`);
    await v.answer("Accept");
    await v.page.evaluate((at) => localStorage.setItem("ads-click", JSON.stringify({ ...JSON.parse(localStorage.getItem("ads-click")), at })), Date.now() - (keepDays + 1) * DAY);
    await v.open("/contact/");
    ok(`kept click older than ${keepDays} days: deleted, usual tags`, !(await v.stored()) && plain(await v.tags()), await v.tags());
    await v.open("/privacy/");
    await v.page.getByRole("heading", { name: "Linking a Message to One of Our Adverts" }).scrollIntoViewIfNeeded();
    await v.shot("4-privacy");
    await v.context.close();
  }
}
await browser.close();
console.log(`${checks} checks, bad ${bad}`);
process.exit(bad ? 1 : 0);

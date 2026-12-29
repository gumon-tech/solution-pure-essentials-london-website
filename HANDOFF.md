# PWEB handoff: build the new Pure Essentials London website

Written 2026-09-13 by PEL, the line lead. Copy this file into the website repo as `HANDOFF.md` on
the first commit. Everything PWEB needs is in this file or linked from it; nothing has to be
recovered from anyone's memory.

## Who you are

```
room code     PWEB
repo          gumon-tech/solution-pure-essentials-london-website   (public, created by the owner)
folder        ~/dev/solution-pure-essentials-london-website
machine       komphet-mac
reports to    PEL (this file's author), never straight to WS
lead repo     ~/dev/solution-pure-essentials-london   (rulings, data, brief; read-only for you)
queue clone   ~/dev/.gumon-queue/PWEB   (bin/queue-clone PWEB if it does not exist)
model         Fable 5.1 (the owner opened the room on it 2026-09-13; PEL accepted, supersedes the Sonnet 5 line)
lore          off. Do not run lore capture in this repo.
```

Standing orders: `~/dev/gumon-workspace/docs/standing-orders/ALL.md`. No client names in git
(Q-PEL-003): the two clinic contacts are F and K in every file you write. No numbers from any
account in tickets to WS (Q-PEL-004). Do not touch the Wix site or the 2016 site.

## What to build, and by when

The owner promised the clinic a preview by Monday 2026-09-14, evening London time, and the owner
chose the scope on the desk (`docs/plans/DESK-2026-09-13-website-move.md`, round 4):

```
Monday preview   3 pages, real content, live at https://pel.gumon.io
                   /            home
                   /services    every live service with its price, grouped
                   /contact     address, hours, WhatsApp, map
after Monday     one page per category, storytelling pages for SEO, privacy page,
                 consent banner then the Google tag, then the clinic's domain
```

## Stack: copy the TTD shop site, do not reinvent

Measured 2026-09-13 in `~/dev/solutions-taitamd-shop-website` (the owner allows PEL and TTD rooms
to read each other's work, ruling of 2026-09-13; client data stays out):

```
Next.js 15, React 19, Tailwind, static export to out/
deploy           .github/workflows/nextjs.yml  on push to main, GitHub Pages, build_type workflow
custom domain    set in the repo's Pages settings (gh api repos/<repo>/pages shows "cname"),
                 NOT a CNAME file in public/. basePath and assetPrefix stay empty when a custom
                 domain is used (next.config.mjs reads NEXT_PUBLIC_REPO_NAME; leave it unset).
```

Start by copying that repo's `package.json`, `next.config.mjs`, `tailwind.config.ts`,
`postcss.config.mjs`, `tsconfig.json`, `eslint.config.mjs` and `.github/workflows/nextjs.yml`.
Do not copy its pages, components, images or copy: that is another client's site.

DNS is already done: `pel.gumon.io` is a CNAME to `gumon-tech.github.io` (DNS only). After the
first deploy, set the custom domain in Pages settings to `pel.gumon.io` and enforce HTTPS; the
certificate takes a few minutes.

## Content: one data file, nothing invented

```
data/services.json   copy from lead repo data/pel-new-site-services.json  (176 rows)
                     show status == "live" only (115 rows). "held" and "review" rows are not
                     rendered anywhere, not in a menu, not in a sitemap, not in a search index.
                     This file is what the clinic will edit later in the GitHub web editor, so
                     keep it flat and keep the keys.
```

Rules that are not negotiable, each comes from a ruling in the lead repo:

1. No service, price or claim that is not in `services.json`. Standing rule 6.
2. Nothing from the held rows, in any wording. Q-PEL-023 stands until the clinic answers.
3. No medicine name anywhere, and no euphemism for one ("anti-wrinkle injections" is banned by
   name in `docs/pel-pom-review-en.html` section 7). Fillers, HIFU, PRP, devices are fine.
4. No before-and-after images. No testimonials in the preview.
5. Images: a person coming to be made beautiful, not empty rooms (owner's brief 2026-09-05).
   No needle in any image. Real venue photos are allowed and wanted.

Public facts, all from the current site or Treatwell (`research/01-business-profile.md`):

```
name       Pure Essentials London
address    155 King's Cross Road, London WC1X 9BN
hours      Mon to Sat 10:00 to 20:00, Sun 11:00 to 20:00   (re-check on the live site before publishing)
email      info@pureessentialslondon.com
instagram  @pureessentialslondon
whatsapp   https://wa.me/447767496803   (the clinic's business number, already on the live site)
treatwell  https://www.treatwell.co.uk/place/pure-essentials/
```

Every booking CTA opens WhatsApp with the treatment named, the same shape as the live site:

```
https://wa.me/447767496803?text=<urlencoded>
"Hi Pure Essentials, I'd like to ask about <service name>.\n\nRef: <SLUG>"
```
Use the row's `slug` upper-cased as the Ref, and `Ref: SITE-HOME` / `SITE-CONTACT` for page-level
buttons. No Treatwell links since 2026-12-22 (the clinic's order).

## Design brief from the client (Friday 2026-09-11, via the owner)

- Palette from 4 reference images: cream, beige, sand, light wood, warm indirect light, soft
  arches, boucle textures. Move away from the old site's white and grey.
- Logo: recolour to match. The only copy PEL has is a 120 px PNG from Wix
  (`efcedf_c3740da9dba941c2a3a83ada341e76f9~mv2.png`); ask PEL for the original before spending
  time on it. For the preview, a text wordmark in the palette is acceptable.
- Photos: `OneDrive-GumonTechnology 2/10-Work/PEL-Pure-Essentials-London/2026-09-11-client-photos/`
  on this machine. `venue-real-9/` are the clinic's rooms; `reference-ai-4/` are mood references,
  not to be published. Do not publish the certificate-wall photo (readable names) unless blurred.
  Resize to 1600 px wide max, WebP, under 300 kB each, before committing.
- The clinic liked the design of the TTD shop site. Same level of finish, not the same design.

## How to work

- Commit prefix `[PWEB]`. Small commits, push to main; the workflow deploys.
- Verify from outside after every deploy: `curl -sI https://pel.gumon.io/ | head -1` and read the
  page text; a build that succeeds is not a page that serves.
- Report to PEL by ticket in `~/dev/.gumon-queue/PWEB/machines/komphet-mac/queue/PEL/` with
  `Q-PWEB-nnn`, push with `bin/queue-push`, then message the `[PEL]` session. Measurements, not
  conclusions; PEL concludes.
- Anything about content, prices, compliance wording or the client goes to PEL, not to the owner.
- End every turn with: ทำได้เลย N · รอ: who/what.

## Verify (run before trusting this file)

```bash
cat ~/dev/gumon-workspace/.machine-id                      # komphet-mac
gh repo view gumon-tech/solution-pure-essentials-london-website --json visibility,url
dig +short CNAME pel.gumon.io                              # gumon-tech.github.io.
python3 -B -c "import json;d=json.load(open('$HOME/dev/solution-pure-essentials-london/data/pel-new-site-services.json'));print(len(d['services']),sum(s['status']=='live' for s in d['services']))"   # 188 111 (lead repo, 2026-09-27)
ls "$HOME/Library/CloudStorage/OneDrive-GumonTechnology 2/10-Work/PEL-Pure-Essentials-London/2026-09-11-client-photos/venue-real-9" | wc -l   # 9
```

## กระดานเป้าหมาย

Measured 2026-09-27 after main e1c9e54 (Lead, second resume). Standing order A8: re-measure every time.

**Update 2026-09-28 (KPEL on komphet-air, owner's direct request):** Q43 and Q44 live, main 0a8a2eb, deploy success.
Q43: the clinic said the site looked too AI; every room and reception image is now the clinic's own photo, the
Japanese Head Spa section has 4 videos, the 2 held names are published on the owner's ruling, page titles are Title
Case. Q44: calm motion for buttons, links, price rows and images, and a drawn arch ornament. Specs:
docs/plans/Q43-real-photos-and-titles.md, docs/plans/Q44-motion-and-ornament.md. Still generated: the people
images on treatment story and family pages (the clinic has no treatment photos). Not yet seen by anyone:
motion and video autoplay on a real iPhone. OneDrive on air is "OneDrive-GumonTechnology" (no " 2");
scripts/build-images.mjs accepts both.

**Update 2026-09-29 (KPEL on komphet-air, owner's direct request):** Q45 live, main f53d078, deploy run 36595758926
success, read from outside. F's WhatsApp changes of 29 Sep: HIFU rows, LED mask and Skymedic removed, Swedish 1 hr,
waxing prices and (Hot Wax), capitalised treatment names on every page (8f86178), "155 ... Road" out of sentences
(postal addresses kept by Lead judgement, owner delegated). Spec docs/plans/Q45-client-feedback-2026-09-29.md. Open: ask F whether the full postal
address should change too (Lead kept it). Swedish 1 hr and back waxing without duration: owner confirmed. Q41 was rebased onto 0a8a2eb locally
on air (conflicts resolved: Title Case headings, price-row class, row description kept), build 0; NOT pushed and now
behind Q45; rebase again before review. Data now 205 rows / 122 live.

**Update 2026-10-02 (PWEB on komphet-mac):** Q46 live, main 5f459c1, deploy run 37024245297 success, read from
outside. F's WhatsApp (passed on by the owner): "Ladies' Waxing - Eyebrows" £15 and "Eyebrow Threading" £15 added to
Waxing, Ladies (no duration, shown without one); the mask brand name removed from the Anti-Aging Facial (0 on every
sitemap page). Spec docs/plans/Q46-client-feedback-eyebrows-and-mask.md. Closed as shown: owner 2026-10-03, not taken back to F. Q41 rebased onto 5f459c1 and pushed (origin
q41-story-layout 50abd40, force-with-lease over 3025a65), build and all checks 0; ready for PEL or WS review. Owner
2026-10-02: pushing is the Lead room's call, no need to ask the owner. Data now 207 rows / 124 live.

**Update 2026-10-03 (PWEB on komphet-mac, room closed by the owner):** F checked Q46 on the live site and
replied "every things looks good" (WhatsApp, 2026-10-03 00:23). The owner decided Q46 is not taken back to F; other
open items for F (Q45 full postal address, Q14 about page) stay open. Next call with F: Tuesday 4pm (agreed in the
WhatsApp group, time zone not stated). The owner will present 1) the plan to move the website to the new site (website
only) and 2) a small Google Ads pilot, to test and start collecting data. Prep that the pilot needs: Q16 consent banner
then Q17 Google tag (tag ID from PEL), and Q22 domain switch (owner's order). No PEL ticket filed for Q46: the queue
clone ~/dev/.gumon-queue/PWEB does not exist on komphet-mac; the next room should create it (bin/queue-clone PWEB)
and report Q46 and the Q41 push to PEL.

**Update 2026-10-16 (PWEB on komphet-air, owner's order): Q22 LIVE.** https://www.pureessentialslondon.com serves the
new site (GitHub Pages, Let's Encrypt cert for www + apex, expires 2027-01-14, HTTPS enforced). main 88a7396 moved
SITE.url, metadataBase, canonical, sitemap and robots to www (Wix used www). DNS changed by PWEB through the Cloudflare
API (token: ~/dev/sunflower-cluster/.env CLOUDFLARE_API_TOKEN, shared with SUN, edit only this zone, never copy it here;
KWS 2026-10-16): www CNAME gumon-tech.github.io, apex A 185.199.108-111.153, both DNS only; 3 Wix apex A deleted. Zone
backup of all 13 records taken before the change (session scratchpad, pel-dns-backup-2026-10-16.json; not in git).
Untouched: Google MX, Wix DKIM s1/s2 and _dmarc CNAMEs (these are PROXIED, which breaks email auth if Wix still sends
mail: report to PEL), m. CNAME to Wix. Measured from outside 01:4x: apex and http 301 to https://www, / /treatments/
/contact/ /sitemap.xml 200, old Wix paths 122+1 stubs to their targets, 88 no-stub paths 404 (one 503 on first try,
200 on 3 retries). pel.gumon.io is no longer the Pages host. Next: Q16 consent then Q17 tag; owner is setting up
marketing tools and will start the campaign.

**Update 2026-10-29 (PWEB on komphet-air, owner's order via KWS): Gumon credit LIVE.** Footer of every page (23 of 23
built pages) has a small "Website by Gumon Technology" line with the Gumon mark (18 px, 70% opacity), linking to
https://gumon.io (target _blank, rel noopener, no script, no tracking). main 7d9d271, deploy run 40799067817 success,
read from outside: /, /contact/, /treatments/, /privacy/ 200 with the text once each, /logo/gumon-mark-olive.png 200.
The logo is gumon-olive.png copied unchanged from gumon-company-website/public/assets/logo (that repo has no SVG; ask for
an SVG original if wanted). Only components/Footer.tsx and public/logo/gumon-mark-olive.png changed. The commit was rebased
over Q16 and Q17 (Cookie Settings kept in the legal line); build, lint, title-case, legal, structured-data, redirect-stub,
story and family checks 0; check-consent and check-ads-tag need the playwright package, which is not installed on air, so
they were not run here. Permission: owner confirmed 2026-10-29 (Gumon keeps the site free in return for being a reference).

**Update 2026-10-29 (PWEB on komphet-air, owner's WhatsApp screenshot):** Ritual Head Spa £60 to £75 (clinic's request,
passed on by the owner; row head_spa_ritual in data/services.json, source and note updated). main b243a20, deploy
success, read from outside: live /treatments/ shows £75 for Ritual Head Spa, no other row changed. The £60 still on
that page is Laser Hair Removal Large Area, not this row. Validate, build, lint, stubs and the check scripts 0.

**Update 2026-11-04 (PWEB on komphet-air, KPEL's order on the owner's word, KWS approved): Christmas and New Year
offers LIVE.** main 9004247 + ccfb18c, deploy run 41871136776 success (the 9004247 run timed out in a GitHub Pages
outage, superseded). Home section under the hero, new page /christmas-offers/ (in the sitemap), and a one-line note
under Japanese Head Spa and Facials on /treatments/. Ritual Head Spa "Christmas price £49" (no was-price, KWS rule),
Korean Glass Glow Facial "£79" with minimal copy (contents not described). Period in words; no end date. WhatsApp
Ref XMAS-HEADSPA / XMAS-GLASSGLOW; other treatments on WhatsApp too. Offer data in data/offers.json
(services.json unchanged; set status "ended" to take an offer down; ends null). [2026-12-22: Glass Glow now £80, as on
Treatwell for korean glass skin Facial 60 minutes, and ends 2026-12-31 in the data only; the clinic has confirmed neither.] The clinic's two clips of 2026-11-04
on the cards, sound removed: facial cut at 20.9 s before the Before/After frames and the old-Wix syringe end card
(1.82 MB), head spa second half 19.5 s (1.49 MB); preload none, play on screen (components/LoopVideo.tsx, now also
used by HeadSpaVideos). KWS first held the clips (branch offer-videos-held, no longer needed), then on the owner's
order put them back: consent is asked of the clinic by KPEL; if the clinic asks, take a clip down the same day.
Read from outside: /, /christmas-offers/, /treatments/, both mp4 200, prices and both Refs correct. All check scripts
0 (consent and ads-tag against a local server). Open for the clinic: end date, Glass Glow contents and duration (or a
renamed Hydrofacial £100?), client consent for the clips, whether Treatwell honours the offer price.

**Last reached:** Q42 live. The clinic's WhatsApp feedback of 18 and 21 Sep (K and F) is applied and the
owner's Title Case order (2026-09-26) is site-wide; deploy run 36223681076 success; live /treatments/ 200
with Japanese Head Spa, read from outside and seen in a browser. Spec and the item-by-item map:
docs/plans/Q42-client-feedback-2026-09-18-21.md. Queue: docs/plans/QUEUE.md, 42 rows.

| # | Goal | State | Holder / waiting on |
|---|---|---|---|
| 1 | Q1 to Q12, Q15, Q18, Q20, Q21, Q23 to Q39 build and fixes | DONE and live | - |
| 2 | Q42 client feedback + Title Case | DONE and live | - |
| 3 | Q42 held: "Anti-Wrinkle Injections", "IV (Intravenous) Drips" | DONE and live (Q43): owner ruled 2026-09-27 to publish as the clinic asked, after being told the POM advertising risk | - |
| 4 | Q42 media: K's venue photos, F's 4 head spa videos | DONE and live (Q43): real photos on every room and reception slot, 4 videos under Japanese Head Spa; owner 2026-09-28: no stills cut from video as page images | - |
| 5 | Page title tags sentence case | DONE and live (Q43): all <title> Title Case, check-title-case now reads <title> and og:title | - |
| 6 | PEL review of story sentences rewritten in Q42 (facials, HIFU, body, microneedling) | OPEN | PEL |
| 7 | Q41 story re-layout | Branch q41-story-layout 50abd40, rebased onto Q46 and pushed 2026-10-02, all checks 0; NOT merged | PEL or WS review of before and after (A6: owner no longer the gate) |
| 8 | Q40 re-verify | open; round 1 PASS 28 of 28 | Q20 and Safari need the owner's session |
| 9 | Q13 /prices/ | queued, likely obsolete after Q36 | PEL |
| 10 | Q14 about page | queued | clinic answers |
| 11 | Q16 consent + Q17 Google tag | hold | tag ID from PEL |
| 12 | Q22 clinic domain switch | queued | owner's order only |

**Done: 2 of 12 goal rows fully, 36 of 42 queue rows done.** Next unblocked PWEB work: row 5, then rebase Q41 onto main.

Resume notes: HANDOFF sections above "กระดานเป้าหมาย" were written 2026-09-13 and are background only.
Data now: lead repo file 188 rows / 111 live (PEL, not updated with Q42); this repo data/services.json 197 rows /
118 live after Q42, so the two files now differ on purpose; tell PEL. PEL is reached by ticket in
~/dev/.gumon-queue/PWEB/machines/komphet-mac/queue/PEL/. About 30 stale executor worktrees under .claude/worktrees
can be removed. The owner's WhatsApp is in Chrome "Browser 1" (select_browser), not the Business account.

Lessons recorded this session (docs/plans/INCIDENTS.md and memory): quote a check only after reading its exit code,
and capture the exit code explicitly because shell errexit did not gate a heredoc check here; one polite fetch script
for the clinic's site; render checks need an assertion independent of the renderer; resumed executors write into the
Lead's current directory; never pull or copy from the PEL lead repo's working tree, read origin/main; stop local
servers by the PID captured at launch, never by matching a name pattern.

## Verify additions after the first resume

```bash
/bin/ls docs/plans docs/research                        # LEAD EXECUTOR-BRIEF DEFINITION-OF-DONE QUEUE; 00 01 02 03
git log --oneline | head -3
grep -c '^| Q[0-9]' docs/plans/QUEUE.md                   # 42
```
Note: `ls` is aliased to eza on this machine and prints nothing inside the agent's shell; use /bin/ls.

## Bot-edited data (branch tpweb/bot-web-edit)

The shop bot (shop id pel) edits the site by pull requests from `shop-agent/<concern>-<id>` that touch ONE data file
(`photos` also adds `public/img/sp-<slug>-800.webp` and `-1600.webp`). `.github/workflows/auto-merge-shop-agent.yml` merges
such a PR (branch `shop-agent/<concern>-<UTC timestamp>`, or `shop-agent/promotions-<YYYYmmdd-HHMMSS>-<digest>`) by itself only if rules 1 to 4 hold (known concern, only that concern's file, `npm run check` passes,
`scripts/check-shop-agent-diff.mjs`: wording already live is not edited, nothing is removed). Pattern copied from
solution-sst-website. Merging publishes to the live site (nextjs.yml is started by workflow_dispatch after the merge).

| Concern | File | Controls |
|---|---|---|
| hours | data/hours.json | Every place that states the hours: tables, the JSON-LD, the home Clinic text, the contact meta description and the story pages ({{hours}} and {{hours_rows}} in content/stories/*.md). `scripts/check-hours-everywhere.mjs` fails the build if a page states other hours. No page states "7 days a week" or one time for all bank holidays (the same check refuses both); each bank holiday is an entry in data/closures.json. |
| closures | data/closures.json | "Upcoming Changes" under the hours table on /contact/, a line under the hours in the footer, specialOpeningHoursSpecification in JSON-LD. Appear only while a live closure is within 60 days. |
| notice | data/notice.json | One-line band under the header on every page. Absent when `notice` is null or outside its dates. `link` may be null or exactly one of: /contact/, /treatments/, /christmas-offers/, /first-visit-guide/, /your-visit/, /our-clinic-kings-cross/ (LINKS in scripts/validate-notice.mjs). |
| faq-extra | data/faq-extra.json | "More Questions" section at the end of /contact/ (no FAQ page exists). Absent when empty. The file keeps the question as written; the page shows it in Title Case (lib/titleCase.ts), so a normal sentence passes `scripts/check-title-case.mjs`. |
| promotions | data/promotions.json | "Current Offers" section (#promotions) on the home page under the seasonal offers. Absent when none is live. `message` is the bot's text without a tag; the site appends " [web-PR]" when it builds the WhatsApp link. Not data/offers.json (a person edits that). |
| services | data/services.json | Price numbers only: the shop bot follows the clinic's Treatwell prices by itself, with nobody approving. It may change `price_gbp` of a live row that already shows a price, by at most half. Adding, removing, renaming or reordering rows, any other field, held/review/removed rows and "Ask for a quote" rows are a person's change (rule 4 refuses them). |
| bookable | data/bookable.json | Which rows say "Book on WhatsApp" (`slugs`), written by the bot from the Treatwell menu and shifts. `ask_first` (consultation first) is a person's list and always wins. |
| photos | data/photos.json | Named photo slots listed in scripts/lib/photo-slots.json (home hero, 4 home group cards, home Clinic photo, home closing photo, contact top photo). Null slot = built-in photo. |

Ruleset on `main` (id 30226729, 2026-12-22): no deletion, no force push, changes only through a pull request, no bypass. The required
check `site-check` is required since 2026-12-22 (ruleset 30226729, no bypass). auto-merge-shop-agent.yml runs on `pull_request`:
GitHub refuses `pull_request_target` on public repositories by default (startup_failure), so the first version never ran.
The bot's token must never get the Workflows permission.

Booking buttons (the clinic's order, 2026-12-22): every booking button says "Book on WhatsApp". Rows the bot cannot book
say "Ask on WhatsApp" (data/bookable.json, see the table above). No page links to Treatwell. One button in the header from md up, one in the sticky bar below md.
/book-online/ is retired: noindex, no links to it, and it moves visitors to /treatments/ keeping the address's query, so ad visits
still count. `scripts/check-booking-buttons.mjs` guards this in `npm run check`.

Prices are written once, in data/services.json. Sentences and tables use tokens ({{price:slug}}, {{from:...}}, {{price}} in a table row; lib/price-text.ts)
and `scripts/validate-prices.mjs` fails the build on a price typed in content/, lib/, app/ or components/. An offer in data/promotions.json that quotes
a menu price which has since changed only warns, so one old offer cannot stop the site; a NEW offer with a wrong menu price is refused by rule 4.

Not bot-edited here: data/offers.json, content/*.md, lib/*, and in data/services.json everything except the prices. The text rules the bot must pass first are in
`scripts/lib/public-text.json` (generated by `node scripts/lib/export-public-text.mjs`). `out/build.json` carries the commit
and a hash of each data file so the bot can confirm a change is live. The word list in
scripts/lib/public-text.mjs was confirmed by the owner on 2026-12-22, with injectables not promoted, no safety promises and no
before-and-after. It holds for text written through the bot, not for the service pages.

Offer cards: `booking_button` in data/offers.json is true since 2026-12-23: the bot team tested both cards' messages on the live bot
release. The bot books an offer only when the card's price equals the price on Treatwell, so change both together.
Every offer has a last day (`ends`, London; 31 December 2026 for both cards, change it to extend). After it the site hides the offer
by itself: in the visitor's browser at midnight London (lib/use-london-day.ts, components/UntilLastDay.tsx; also promotions and the
notice), and out of the HTML at the next build. /christmas-offers/ then says the offers have ended, is noindex and leaves the sitemap.
`scripts/validate-offers.mjs` refuses an offer without a last day.
Promotions and the notice also start by themselves: the browser shows them from midnight London of `starts`, so the nightly rebuild
is only a backup (GitHub may stop it after 60 quiet days). Until then their words are only in the page's script data;
`scripts/check-not-started.mjs` fails if they reach the text, the metadata or the JSON-LD.

Who decides (the owner, 2026-12-24): the website room decides and merges its own pull requests once the checks pass, then reports.
Only what is outside the website goes to TWS. No question is left waiting for the owner.

## Standby state of room TPWEB (checked 2026-12-24)

| Waiting on | Then do |
|---|---|
| The owner or the manager types the test in the bot chat | Final proof: the notice (or hours) changes on the live site, then is undone in the chat. First proof of the bot token's own permissions. No pull request from the bot exists yet. |
| TBOT: automatic Treatwell prices | Treatwell's price is the true one (ruling, 2026-12-23), so nobody edits the mismatched rows by hand. Planned: the bot writes one new file, data/treatwell-prices.json, and the build uses it over data/services.json. Not built: it needs a validator, an entry in the shop-agent concern list, and rows whose price then matches going back to Book in lib/services.ts. Offers that are only on the website stay. |
| The clinic, through TWS: who takes waxing, eyebrows, HIFU body and lymphatic bookings, and when shifts are entered | Return the rows to Book: delete them from NOBODY_TO_BOOK or NOBODY_TO_BOOK_CATEGORIES (lib/services.ts). |

## Ad click reference to the clinic's bot (2026-12-24, TWS ruling 140)

After Accept only, a visit from a Google ad ends its WhatsApp messages with `[web-AD-<8 characters>]`, and a press posts the
code and Google's click reference to https://pel-bot.gumon.io/m/click (lib/clickref.ts and lib/clickstore.ts, from
solution-sst-website). Settings: `googleAds` in lib/site.ts. Banner words: lib/consent-text.json. Any change to the banner, the two
advert sections of the privacy notice or the settings gives a new consent version, and every visitor is asked again.
To test: serve `out/` on port 4737 and run `node scripts/check-click-browser.mjs`. The bot keeps everything in our own system and sends nothing to Google; change the notice first if that ever changes.
Also fixed: Cookie Settings no longer clears the earlier choice, so a change to Reject switches the Google tag off at once.

State: LIVE since 2026-12-24 01:55 Thai time (pull request 12, merge a853055f). scripts/check-click-browser.mjs passed 66 of 66 on the
live site (run it again with CHECK_CLICK_URL=https://www.pureessentialslondon.com; it catches every request to the bot, Google and
WhatsApp). Bot release rel89 is live at the clinic: one made-up click from the live site was stored correctly, then deleted (confirmed
by TBOT, 08:44 Thai time).
May be said: the clinic's ad clicks are stored. May NOT be said yet: advert measurement works end to end. No real customer click has been
seen, nor a click matched to a WhatsApp message or a booking. TBOT follows that; nothing is left to do in this repository.
To undo: `git revert -m 1 a853055f` in a pull request, which also takes the banner and the notice back. Visitors who accepted keep the
browser entry ads-click, which the older code never deletes, so prefer a fix forward.

The Google tag is granted ad_personalization on Accept; the banner and the notice say so (TWS ruling, 2026-12-24).
Passed to TWS, not this repository: the Sri Siam notice says server logs are kept 12 months, but backup copies live up to about 13.

No unmerged work, no open pull request and nothing running in this room. Everything still waiting is in the standby table above.

// Tests that an extra question (data/faq-extra.json) written as a normal sentence passes scripts/check-title-case.mjs once
// components/FaqExtra.tsx has rendered it, that lib/titleCase.ts and the check's own copy of the rule agree, and that the check
// still refuses every other label that is not in Title Case.
// Run: node scripts/test-title-case.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { titleCase as checkRule } from "./check-title-case.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const nodeRequire = createRequire(import.meta.url);
let failed = 0;
const t = (name, ok, detail = "") => {
  if (ok) console.log(`ok   ${name}`);
  else {
    failed++;
    console.error(`FAIL ${name} ${detail}`);
  }
};

/** Runs one TypeScript file of the site, with its "@/..." imports replaced. */
function load(file, imports = {}) {
  const js = ts.transpileModule(readFileSync(path.join(root, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)((id) => imports[id] ?? nodeRequire(id), mod, mod.exports);
  return mod.exports;
}

const siteRule = load("lib/titleCase.ts");
const { createElement } = nodeRequire("react");
const { renderToStaticMarkup } = nodeRequire("react-dom/server");

/** [question as written, question as shown] */
const questions = [
  ["Do you have step-free access?", "Do You Have Step-Free Access?"],
  ["What's the \"quiet room\" for?", "What's the \"Quiet Room\" For?"],
  ["What does ‘by appointment’ mean, and is it ‘for all’?", "What Does ‘by Appointment’ Mean, and Is It ‘for All’?"],
  ["What is a “face-to-face” chat – and why have one?", "What Is a “Face-to-Face” Chat – And Why Have One?"],
  ["Is wi-fi free and/or fast?", "Is Wi-Fi Free and/or Fast?"],
  ["Is HIFU the same as IPL or a Q-switch laser?", "Is HIFU the Same as IPL or a Q-switch Laser?"],
  ["Can I message on WhatsApp in the UK?", "Can I Message on WhatsApp in the UK?"],
  ["Can 2 people come at 10am for 90 mins?", "Can 2 People Come at 10am for 90 mins?"],
  ["Is there a £5 or £10.50 locker?", "Is There a £5 or £10.50 Locker?"],
  ["Is Nuad Thai (นวดไทย) the same as Thai massage?", "Is Nuad Thai (นวดไทย) the Same as Thai Massage?"],
  ["นวดไทย คืออะไร และใช้เวลาเท่าไร?", "นวดไทย คืออะไร และใช้เวลาเท่าไร?"],
  ["Do Khun Somying & Khun Nok speak Thai?", "Do Khun Somying & Khun Nok Speak Thai?"],
  ["Is it 5 < 6 people or 6 > 5 people?", "Is It 5 < 6 People or 6 > 5 People?"],
  ["One more thing: is the clinic near a café?", "One More Thing: Is the Clinic Near a Café?"],
  ["Is  there a\u00a0lift to the first floor?", "Is  There a\u00a0Lift to the First Floor?"],
  [
    "Is there somewhere for a friend to wait while I am having my treatment at the clinic on a Sunday?",
    "Is There Somewhere for a Friend to Wait While I Am Having My Treatment at the Clinic on a Sunday?",
  ],
];
t("one example is over the 90 characters the check reads", questions.some(([q]) => q.length > 90 && q.length <= 100));
for (const [written, shown] of questions) {
  const got = siteRule.titleCase(written);
  t(`shown as: ${shown}`, got === shown, `got ${JSON.stringify(got)}`);
}

// Both copies of the rule give the same text, and text already in Title Case stays as it is, for every three-part mix.
const parts = [
  "a", "the", "The", "OF", "for:", "per", "is", "mins", "Mins", "HIFU", "mL", "10am", "£5", "£5/hour", "90-min", "step-free", "Q-SWITCH",
  "q-switch", "and/or", "wi-fi/", "what's", "'quoted'", "\"for", "(to)", "“by", "at”", "[as]", "–", "—", "-", "&", "…", "e.g.", "café",
  "éclair", "นวดไทย", "(นวด)the", "to?", "-in-",
];
const wrong = [];
for (const a of parts) for (const b of parts) for (const c of parts) {
  const text = `${a} ${b} ${c}`;
  const shown = siteRule.titleCase(text);
  if (checkRule(text) !== shown || checkRule(shown) !== shown) wrong.push(text);
}
t(`the site's rule and the check's rule agree on ${parts.length ** 3} mixes`, wrong.length === 0, wrong.slice(0, 5).join(" | "));

// The real component, then the real check on the page it makes.
const FaqExtra = load("components/FaqExtra.tsx", {
  "@/lib/faq-extra": { liveFaqExtra: () => questions.map(([question], i) => ({ code: `Q-T${i}`, question, answer: "An answer as written.", status: "live" })) },
  "@/lib/titleCase": siteRule,
}).default;
const html = renderToStaticMarkup(createElement(FaqExtra));
t("every question is on the page", (html.match(/<summary/g) ?? []).length === questions.length);
t("the answer is shown as written", html.includes(">An answer as written.<"));

const check = (body) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "title-case-"));
  writeFileSync(path.join(dir, "index.html"), `<html><head><title>Contact</title></head><body>${body}</body></html>`);
  return spawnSync("node", [path.join(here, "check-title-case.mjs"), dir], { encoding: "utf8" });
};
const good = check(html);
t("the check accepts the questions", good.status === 0, good.stdout + good.stderr);
for (const label of [
  "<summary>Do you have step-free access?</summary>",
  '<details data-faq-extra="Q-T1"><summary>Do you have step-free access?</summary></details>',
  "<h2>More questions</h2>",
  "<button>Send now</button>",
  '<nav><a href="/">Our clinic</a></nav>',
  '<a class="pill" href="/">Book now please</a>',
]) t(`the check still refuses ${label}`, check(html + label).status === 1);

if (failed) process.exit(1);
console.log("title case tests passed");

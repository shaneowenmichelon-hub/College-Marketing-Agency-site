const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.join(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function resolveSrc(p) {
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    if (fs.existsSync(p + ext) && fs.statSync(p + ext).isFile()) return p + ext;
  }
  throw new Error("cannot resolve: " + p);
}

function load(file) {
  const m = new module.constructor(file, module);
  m.filename = file;
  m.paths = module.paths;
  m.require = (id) => {
    if (id.startsWith("@/")) return load(resolveSrc(path.join(root, "src", id.slice(2))));
    if (id.startsWith(".")) return load(resolveSrc(path.join(path.dirname(file), id)));
    return require(id);
  };
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  m._compile(compiled, file);
  return m.exports;
}

function newSection(page) {
  const start = page.indexOf('title="Scoping guides by program."');
  const end = page.indexOf('id="faq"');
  assert.ok(start >= 0, "scoping guides heading");
  assert.ok(end > start, "faq follows scoping guides");
  return page.slice(start, end);
}

function anchors(source) {
  return [...source.matchAll(/<Link\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/Link>/g)].map((match) => ({
    href: match[1],
    text: match[2].replace(/\s+/g, " ").trim(),
  }));
}

const OWNER_GUIDES = [
  ["/insights/college-brand-ambassador-program", "ambassador programs for college students"],
  ["/insights/switching-campus-marketing-agencies", "agency transition process"],
  ["/insights/student-influencer-marketing", "student influencer marketing"],
  ["/insights/college-marketing-campaigns", "college advertising campaign management"],
  ["/insights/college-campus-advertising", "college campus advertising"],
  ["/insights/college-sports-marketing-agency", "college football marketing"],
];

const CASE_STUDIES = [
  ["/work/night-school-tour-fall-2026-nutrl-beatbox", "Night School Tour Fall 2026 case study"],
  ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover case study"],
];

test("pricing page routes dropped-query owners through exact scoping-guide anchors", async () => {
  const page = read("src/app/pricing/page.tsx");
  const section = newSection(page);

  assert.match(page, /<Section tone="light">[\s\S]*title="Scoping guides by program\."/);
  assert.match(page, /These program guides cover execution details before you request a custom quote\./);
  assert.match(page, /Use them to define scope for each channel and review completed campus activations for reference\./);
  assert.match(page, /<Section id="faq" tone="muted"/);

  for (const [href, anchor] of OWNER_GUIDES) {
    assert.match(page, new RegExp(`href: "${href}"[\\s\\S]*?anchor: "${anchor}"`));
  }
  for (const [href, anchor] of CASE_STUDIES) {
    assert.match(section, new RegExp(`href="${href}"[\\s\\S]*?>\\s*${anchor}\\s*<`));
  }

  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const PricingPage = load(resolveSrc(path.join(root, "src/app/pricing/page"))).default;
  const html = renderToStaticMarkup(createElement(PricingPage));
  for (const [href, anchor] of [...OWNER_GUIDES, ...CASE_STUDIES]) {
    assert.match(html, new RegExp(`href="${href}"[^>]*>\\s*${anchor}\\s*<`));
  }
  assert.match(html, /href="\/insights\/college-marketing-agency"[^>]*>\s*choosing a college marketing agency\s*</);
  assert.match(html, /Scoping guides by program\./);

  assert.match(page, /href="\/insights\/college-marketing-agency"/);
  assert.match(page, />\s*choosing a college marketing agency\s*</);
  assert.match(page, /title: \{ absolute: PRICING_DOCUMENT_TITLE \}/);
  assert.match(page, /title=\{PRICING_H1\}/);
  assert.match(page, /\{PRICING_COST_QUESTION\}/);
  assert.match(page, /<FaqPageJsonLd items=\{faqs\} path="\/pricing" \/>/);
  assert.match(page, /label: "Contact Collegiate Agency", href: "\/contact"/);
  assert.equal(page.includes("calendly") || page.includes("calendar"), false);
});

test("new pricing guide section has no dollar figures or banned words", () => {
  const page = read("src/app/pricing/page.tsx");
  const section = newSection(page);
  assert.equal(/\$\d/.test(section), false);
  assert.equal(/\bpricing\b|\bcost\b/i.test(section), false);
  for (const banned of ["fraternity", "Jus College", "Anheuser-Busch", "calendly", "calendar"]) {
    assert.equal(page.toLowerCase().includes(banned.toLowerCase()), false, banned);
  }
});

test("pricing page does not send outbound anchors named pricing or cost", async () => {
  const page = read("src/app/pricing/page.tsx");
  for (const link of anchors(page)) {
    if (link.href === "/pricing") continue;
    assert.equal(/\bpricing\b|\bcost\b/i.test(link.text), false, `${link.href} ${link.text}`);
  }
  for (const [, anchor] of OWNER_GUIDES) {
    assert.equal(/\bpricing\b|\bcost\b/i.test(anchor), false, anchor);
  }
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const PricingPage = load(resolveSrc(path.join(root, "src/app/pricing/page"))).default;
  const html = renderToStaticMarkup(createElement(PricingPage));
  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const href = match[1];
    const text = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (href === "/pricing") continue;
    assert.equal(/\bpricing\b|\bcost\b/i.test(text), false, `${href} ${text}`);
  }
});

test("pricing guide hrefs resolve to published articles and case studies", () => {
  const { getPost, getCaseStudy } = load(resolveSrc(path.join(root, "src/lib/content")));
  for (const [href] of OWNER_GUIDES) {
    assert.ok(getPost(href.slice("/insights/".length)), href);
  }
  for (const [href] of CASE_STUDIES) {
    const study = getCaseStudy(href.slice("/work/".length));
    assert.ok(study && !study.sample, href);
  }
});

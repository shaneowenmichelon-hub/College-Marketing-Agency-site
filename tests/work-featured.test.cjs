const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.join(__dirname, "..");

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
    if (id === "next/link" || id === "next/image") {
      const Tag = id === "next/link" ? "a" : "img";
      const Component = (props) => {
        const { children, href, alt, src } = props;
        return require("react").createElement(Tag, { href, alt: alt || "", src }, children);
      };
      return { __esModule: true, default: Component };
    }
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

function loadTs(rel) {
  return load(resolveSrc(path.join(root, "src", rel.replace(/\.tsx?$/, ""))));
}

const APPROVED = [
  "3,232,103",
  "3.23M",
  "13",
  "12",
  "10",
  "137",
  "332",
  "0.41",
  "87.2%",
  "101,237",
  "35 of 91",
  "8",
  "246",
  "233",
  "94.7%",
  "5.3%",
  "125",
  "14",
  "449",
  "336",
  "75%",
  "379",
  "84%",
  "345",
  "77%",
  "4,911",
  "117",
  "62%",
  "72%",
  "79%",
  "65%",
  "47%",
  "21%",
  "74%",
  "25%",
  "38",
  "215",
  "580",
  "986,947",
  "90%",
  "95%",
];

function studyText(study) {
  const blocks = (study.article || []).map((block) => {
    if (block.type === "p" || block.type === "h2") return block.html || block.text || "";
    if (block.type === "ul" || block.type === "ol") return (block.items || []).join("\n");
    if (block.type === "table") return [block.caption || "", ...block.columns, ...block.rows.flat()].join("\n");
    return "";
  });
  return [
    study.headline,
    study.challenge,
    study.approach,
    study.results,
    study.stat,
    study.statLabel,
    study.campuses,
    study.metricFootnote,
    ...(study.metrics || []).flatMap((metric) => [metric.value, metric.label]),
    ...blocks,
  ].join("\n");
}

test("featured /work studies stay in order and off the homepage list", () => {
  const { caseStudies, allCaseStudies, workCaseStudies, WORK_FEATURED_SLUGS, getCaseStudy } = loadTs("lib/content.ts");
  assert.deepEqual(
    workCaseStudies().map((study) => study.slug),
    [...WORK_FEATURED_SLUGS],
  );
  assert.equal(workCaseStudies().length, 3);
  assert.deepEqual(
    caseStudies.map((study) => study.slug),
    [
      "sos-consultants-nola-campus-leasing-ambassadors",
      "celsius-campus-sampling",
      "nutrl-night-school-tour-product-placement",
    ],
  );
  const nutrl = getCaseStudy("nutrl-night-school-tour-product-placement");
  assert.equal(nutrl.stat, "425");
  assert.equal(nutrl.results.includes("$50,000"), false);
  assert.equal(nutrl.results.includes("$175,000"), true);
  assert.equal(nutrl.metricFootnote.includes("$50,000"), false);
  assert.equal(allCaseStudies.some((study) => study.slug === "celsius-campus-sampling" && study.sample === true), true);
  const home = fs.readFileSync(path.join(root, "src/app/page.tsx"), "utf8");
  assert.match(home, /caseStudies\.map/);
  assert.equal(home.includes("workCaseStudies"), false);
});

test("/work source order is heading, featured cards, article, campaigns, then FAQ", () => {
  const page = fs.readFileSync(path.join(root, "src/app/work/page.tsx"), "utf8");
  const heading = page.indexOf("WORK_H1");
  const grid = page.indexOf("caseStudies.map");
  const copy = page.indexOf("<CopyBlocks blocks={workIntro()}");
  const campaigns = page.indexOf("<CurrentCampaigns />");
  const faq = page.indexOf('id="faq"');
  assert.ok(heading !== -1 && grid > heading, "H1 before the cards");
  assert.ok(copy > grid, "article text after the cards");
  assert.ok(campaigns > copy, "current campaigns after the article");
  assert.ok(faq > campaigns, "FAQ after current campaigns");
  assert.equal((page.match(/<FaqPageJsonLd /g) || []).length, 1);
  assert.match(page, /<WorkItemListJsonLd /);
  assert.equal(page.includes("celsius-campus-sampling"), false);
  assert.equal(page.includes("sos-consultants-nola"), false);
  assert.equal(page.includes("nutrl-night-school-tour-product-placement"), false);
});

test("rendered /work lists the three new cards and keeps one money-page link", () => {
  const { renderToStaticMarkup } = require("react-dom/server");
  const { createElement } = require("react");
  const { default: WorkPage } = loadTs("app/work/page.tsx");
  const pages = loadTs("lib/indexable-pages.ts");
  const html = renderToStaticMarkup(createElement(WorkPage));
  for (const slug of [
    "/work/night-school-tour-fall-2026-nutrl-beatbox",
    "/work/beatbox-austin-takeover-camp-on-west",
    "/work/polymarket-night-school-promo-codes",
  ]) {
    assert.equal(html.includes(`href="${slug}"`), true, slug);
  }
  const cardOrder = [
    html.indexOf('href="/work/night-school-tour-fall-2026-nutrl-beatbox"'),
    html.indexOf('href="/work/beatbox-austin-takeover-camp-on-west"'),
    html.indexOf('href="/work/polymarket-night-school-promo-codes"'),
  ];
  assert.ok(cardOrder[0] < cardOrder[1] && cardOrder[1] < cardOrder[2]);
  assert.equal(html.toLowerCase().includes("celsius"), false);
  assert.equal(html.includes("SOS Consultants"), false);
  assert.equal(html.includes("nutrl-night-school-tour-product-placement"), false);
  assert.equal(html.includes("NÜTRL case study"), false);
  assert.match(html, /Pretune/);
  assert.match(html, /Campus campaign running at Tulane University/);
  assert.equal((html.match(/"@type":"FAQPage"/g) || []).length, 1);
  assert.equal((html.match(/"@type":"ItemList"/g) || []).length, 1);
  const money = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].filter(
    (match) => match[1] === "/insights/college-marketing-agency",
  );
  assert.equal(money.filter((match) => match[2] === "college marketing agency").length, 1);
  assert.equal(money.filter((match) => match[2] === "campus marketing agency").length, 1);
  assert.equal(money.length, 2);
  assert.equal(pages.WORK_TITLE, "Campus Marketing Case Studies for Brands");
  assert.equal(pages.WORK_H1, "Campus campaigns brands hire Collegiate Agency to run.");
});

test("new case-study figures stay on the approved list and out of the banned phrases", () => {
  const { workCaseStudies } = loadTs("lib/content.ts");
  const { resolveDocumentTitle, TITLE_LIMIT } = loadTs("lib/seo.ts");
  const studies = workCaseStudies();
  const combined = studies.map(studyText).join("\n");
  for (const phrase of APPROVED) {
    assert.equal(combined.includes(phrase), true, phrase);
  }
  for (const study of studies) {
    const slot = [study.headline, study.challenge, study.stat || "", ...(study.metrics || []).map((metric) => metric.value)].join("\n");
    assert.equal(slot.includes("$"), false, study.slug);
    assert.equal(/student-run/i.test(studyText(study)), false, study.slug);
    assert.equal(/Anheuser|ZMM|Confidential|prepared for|Beta Theta|headliner|\bDJ\b/i.test(studyText(study)), false, study.slug);
    const title = resolveDocumentTitle(study.metaTitle).text;
    assert.ok(title.endsWith("| Collegiate Agency"), title);
    assert.ok(title.length <= TITLE_LIMIT, `${title} (${title.length})`);
  }
  assert.equal(combined.includes("$2,500 per campus"), false);
  const polymarket = studies.find((study) => study.slug === "polymarket-night-school-promo-codes");
  const dollarLine = "Those users generated $402K in trading volume on $21.6K of deposits.";
  assert.equal(polymarket.results.includes(dollarLine), true);
  assert.equal(polymarket.headline.includes("$"), false);
  assert.equal(polymarket.challenge.includes("$"), false);
  const pages = loadTs("lib/indexable-pages.ts");
  const indexable = pages.workIndexableText();
  assert.equal(indexable.includes("$402"), false);
  assert.equal(indexable.includes("$21.6"), false);
  assert.equal(indexable.includes(dollarLine), false);
  const config = fs.readFileSync(path.join(root, "next.config.mjs"), "utf8");
  assert.equal(config.includes("celsius-campus-sampling"), false);
});

test("the three new studies are in the sitemap and Celsius is not redirected", () => {
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const urls = new Set(sitemap().map((entry) => entry.url));
  for (const slug of [
    "night-school-tour-fall-2026-nutrl-beatbox",
    "beatbox-austin-takeover-camp-on-west",
    "polymarket-night-school-promo-codes",
    "sos-consultants-nola-campus-leasing-ambassadors",
    "nutrl-night-school-tour-product-placement",
  ]) {
    assert.equal(urls.has(`https://collegiateagency.com/work/${slug}`), true, slug);
  }
  assert.equal(urls.has("https://collegiateagency.com/work/celsius-campus-sampling"), false);
});

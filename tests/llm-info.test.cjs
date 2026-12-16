const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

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
    if (id.startsWith("@/")) return load(resolveSrc(path.join(__dirname, "../src", id.slice(2))));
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
  return load(resolveSrc(path.join(__dirname, "../src", rel.replace(/\.tsx?$/, ""))));
}

const FORBIDDEN_RATES = ["$2,500", "$200", "$7,500"];

function decode(html) {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

test("llm-info pricing matches site.config and the route renders without a phone number", () => {
  const { renderToStaticMarkup } = require("react-dom/server");
  const { createElement } = require("react");
  const { pricing, siteConfig, formatOfficeAddress } = loadTs("site.config.ts");
  const {
    LLM_INFO_FOR,
    LLM_INFO_NOT_FOR,
    LLM_INFO_PATH,
    LLM_INFO_PROOF_SLUGS,
    llmInfoDescription,
    llmInfoProofStudies,
    publishedRate,
  } = loadTs("lib/llm-info.ts");
  const { default: LlmInfoPage } = loadTs("app/llm-info/page.tsx");
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const { STATIC_ROUTE_UPDATED } = loadTs("lib/route-updated.ts");

  const pageSource = fs.readFileSync(path.join(__dirname, "../src/app/llm-info/page.tsx"), "utf8");
  const libSource = fs.readFileSync(path.join(__dirname, "../src/lib/llm-info.ts"), "utf8");
  for (const slug of ["brand-ambassadors", "product-placement", "events"]) {
    assert.equal(pageSource.includes(pricing[slug].range), false, `${slug} rate is hard-coded in the page`);
    assert.equal(libSource.includes(pricing[slug].range), false, `${slug} rate is hard-coded in the module`);
  }
  for (const rate of FORBIDDEN_RATES) {
    assert.equal(libSource.includes(rate), false, rate);
    assert.equal(pageSource.includes(rate), false, rate);
  }

  const html = renderToStaticMarkup(createElement(LlmInfoPage));
  const text = decode(html);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, new RegExp(`<h1[^>]*>${siteConfig.companyName}</h1>`));
  assert.match(html, /<table\b/);
  assert.match(html, /<caption\b/);
  assert.equal(html.includes("<img"), false);

  for (const slug of ["brand-ambassadors", "product-placement", "events"]) {
    assert.equal(text.includes(pricing[slug].range), true, slug);
    assert.equal(text.includes(publishedRate(slug)), true, publishedRate(slug));
    assert.equal(text.includes(pricing[slug].note), true, pricing[slug].note);
  }
  assert.match(html, /Quoted per campaign/);

  for (const rate of FORBIDDEN_RATES) {
    assert.equal(text.includes(rate), false, `rendered ${rate}`);
  }
  assert.equal(/tel:/i.test(html), false);
  assert.equal(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(html), false);
  assert.equal(html.includes("720-202-3873"), false);
  assert.equal(siteConfig.contact.phone, "");
  assert.equal(/calendly|calendar\.google|cal\.com/i.test(html), false);
  assert.match(html, /does not publish a phone number or a calendar link/);
  assert.match(html, new RegExp(siteConfig.contact.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(`href="mailto:${siteConfig.contact.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  assert.equal(text.includes(formatOfficeAddress(siteConfig.offices[0])), true);
  assert.match(html, /href="\/contact"/);
  assert.equal(text.includes(LLM_INFO_FOR), true);
  assert.equal(text.includes(LLM_INFO_NOT_FOR), true);

  for (const stat of siteConfig.stats) {
    assert.equal(text.includes(stat.value), true, stat.key || stat.label);
    assert.equal(text.includes(stat.label), true, stat.label);
  }
  for (const campus of siteConfig.campuses) {
    assert.equal(text.includes(campus.school), true, campus.school);
    assert.equal(text.includes(campus.city), true, campus.city);
  }

  const studies = llmInfoProofStudies();
  assert.deepEqual(studies.map((study) => study.slug), [...LLM_INFO_PROOF_SLUGS]);
  for (const study of studies) {
    assert.equal(html.includes(`/work/${study.slug}`), true, study.slug);
    assert.equal(text.includes(`${study.stat} ${study.statLabel}`), true, study.slug);
    for (const metric of study.metrics) {
      assert.equal(text.includes(metric.value), true, `${study.slug} ${metric.value}`);
    }
  }

  const description = llmInfoDescription();
  assert.equal(description.includes(siteConfig.articleAuthor.name), true);
  assert.equal(description.includes(siteConfig.contact.location), true);
  assert.equal(/\$2,500|\$200|\$7,500|tel:/.test(description), false);

  const footer = fs.readFileSync(path.join(__dirname, "../src/components/Footer.tsx"), "utf8");
  assert.match(footer, /href="\/llm-info"/);

  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  const loc = `https://collegiateagency.com${LLM_INFO_PATH}`;
  assert.equal(byLoc.has(loc), true);
  assert.equal(byLoc.get(loc).lastModified.toISOString(), `${STATIC_ROUTE_UPDATED[LLM_INFO_PATH]}T00:00:00.000Z`);

  const money = fs.readFileSync(path.join(__dirname, "../content/blog/college-marketing-agency.mdx"), "utf8");
  assert.match(money, /^dateModified: 2026-12-16$/m);
  assert.equal(money.includes(LLM_INFO_FOR), true);
  assert.equal(money.includes(LLM_INFO_NOT_FOR), true);
  assert.equal(money.includes('title: College Marketing Agency: How to Choose One'), true);
});

test("llms.txt points at the canonical entity page", async () => {
  const { GET } = loadTs("app/llms.txt/route.ts");
  const body = await (await GET()).text();
  assert.match(body, /\]\(https:\/\/collegiateagency\.com\/llm-info\)/);
  assert.match(body, /Canonical entity page: https:\/\/collegiateagency\.com\/llm-info/);
  for (const rate of FORBIDDEN_RATES) {
    assert.equal(body.includes(rate), false, `llms.txt ${rate}`);
  }
});

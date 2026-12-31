const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function hrefs(source) {
  return [...source.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
}

test("services hub routes dropped queries to owner guides it did not already link", () => {
  const page = read("src/app/services/page.tsx");
  const faq = read("src/lib/services-hub-faq.ts");
  assert.match(page, /eyebrow="Guides"/);
  assert.match(page, /Campaign guides for brand teams\./);
  assert.match(page, /Campus marketing by city/);
  const guidesAt = page.indexOf('eyebrow="Guides"');
  const cityAt = page.indexOf("Campus marketing by city");
  const faqAt = page.indexOf('id="faq"');
  assert.ok(cityAt < guidesAt && guidesAt < faqAt);

  const expected = [
    ["/insights/switching-campus-marketing-agencies", "agency transition process"],
    ["/insights/campus-recruiting-marketing", "college recruitment advertising"],
    ["/insights/student-influencer-marketing", "student influencer marketing"],
    ["/insights/college-marketing-strategy", "college marketing strategies"],
    ["/insights/college-marketing-campaigns", "college advertising campaign management"],
    ["/insights/college-event-sponsorship", "ncaa event sponsorship opportunities"],
    ["/work/polymarket-night-school-promo-codes", "Polymarket Night School promo codes case study"],
  ];
  for (const [href, anchor] of expected) {
    assert.match(page, new RegExp(`href="${href}"[\\s\\S]*?>\\s*${anchor}\\s*<`));
    assert.equal(faq.includes(href), false, href);
  }
  for (const slug of [
    "college-marketing-agency",
    "campus-marketing-agency-rfp",
    "campus-brand-activation-agency",
    "college-brand-ambassador-program",
  ]) {
    assert.equal(page.includes(`/insights/${slug}`), false, slug);
  }
  assert.equal(/become-an-ambassador|apply to the ambassador/i.test(page.slice(guidesAt, faqAt)), false);
  assert.match(page, /Events run \$1,000 to \$150,000\. Everything else is a custom quote\./);
});

test("events page routes sports, activation, launch, and sponsorship queries to owner guides", () => {
  const page = read("src/app/services/events/page.tsx");
  const sponsorships = read("src/components/EventSponsorships.tsx");
  assert.equal(sponsorships.includes("/insights/college-event-sponsorship"), false);
  assert.match(page, /href="\/insights\/college-festival-sponsorship"/);
  assert.match(page, /href="\/work\/nutrl-night-school-tour-product-placement"/);
  assert.match(page, /EVENTS_SHORT_ANSWER/);
  assert.match(page, /<EventSponsorships \/>/);

  const expected = [
    ["/insights/college-sports-marketing-agency", "college sports event marketing"],
    ["/insights/college-marketing-agency", "college marketing agency"],
    ["/insights/campus-brand-activation-agency", "on-campus activation"],
    ["/insights/campus-product-launch", "campus brand rollout"],
    ["/insights/college-event-sponsorship", "ncaa event sponsorship opportunities"],
    ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West case study"],
  ];
  for (const [href, anchor] of expected) {
    assert.match(page, new RegExp(`href="${href}"[\\s\\S]*?>\\s*${anchor}\\s*<`));
  }
  const festivalAt = page.indexOf("/insights/college-festival-sponsorship");
  const sportsAt = page.indexOf("/insights/college-sports-marketing-agency");
  assert.ok(festivalAt < sportsAt);
  assert.match(page, /mt-4 max-w-3xl text-base leading-relaxed text-\[color:var\(--muted-on-light\)\]/);
});

test("about page routes dropped-query owners without changing the existing agency link", () => {
  const page = read("src/app/about/page.tsx");
  assert.match(page, /const ABOUT_DOCUMENT_TITLE = "About Founder Shane Michelon"/);
  assert.match(page, /title="A college marketing agency for brands\."/);
  assert.match(page, /href="\/insights\/college-marketing-agency"/);
  assert.match(page, />\s*college marketing agencies\s*</);
  assert.match(page, /before they pick a channel\./);

  const expected = [
    ["/insights/college-brand-ambassador-program", "ambassador programs for college students"],
    ["/insights/switching-campus-marketing-agencies", "agency transition process"],
    ["/insights/college-sports-marketing-agency", "college sports event marketing"],
    ["/insights/campus-recruiting-marketing", "college recruitment advertising"],
    ["/insights/student-influencer-marketing", "student influencer marketing"],
    ["/work/night-school-tour-fall-2026-nutrl-beatbox", "Fall 2026 Night School Tour case study"],
  ];
  for (const [href, anchor] of expected) {
    assert.match(page, new RegExp(`href="${href}"[\\s\\S]*?>\\s*${anchor}\\s*<`));
  }
  const channelAt = page.indexOf("before they pick a channel.");
  const ambassadorAt = page.indexOf("ambassador programs for college students");
  const figuresAt = page.indexOf("The homepage publishes the figures below.");
  assert.ok(channelAt < ambassadorAt && ambassadorAt < figuresAt);
});

test("new ranking-drop hrefs resolve to published routes and case studies", () => {
  const { getPost, getCaseStudy } = (() => {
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
      m.require = (id) =>
        id.startsWith("@/") ? load(resolveSrc(path.join(root, "src", id.slice(2)))) : require(id);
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
    return load(resolveSrc(path.join(root, "src/lib/content")));
  })();

  const pages = [
    "src/app/services/page.tsx",
    "src/app/services/events/page.tsx",
    "src/app/about/page.tsx",
  ];
  for (const file of pages) {
    for (const href of hrefs(read(file))) {
      if (href.startsWith("/insights/")) {
        assert.ok(getPost(href.slice("/insights/".length)), href);
      }
      if (href.startsWith("/work/")) {
        const study = getCaseStudy(href.slice("/work/".length));
        assert.ok(study && !study.sample, href);
      }
    }
  }
});

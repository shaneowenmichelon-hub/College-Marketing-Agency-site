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

function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1]),
  );
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentenceCount(text) {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean).length;
}

function routeExists(href) {
  const root = path.join(__dirname, "..");
  if (href === "/pricing") return fs.existsSync(path.join(root, "src/app/pricing/page.tsx"));
  if (href === "/services/brand-ambassadors") {
    return fs.existsSync(path.join(root, "src/app/services/brand-ambassadors/page.tsx"));
  }
  if (href.startsWith("/insights/")) {
    const slug = href.slice("/insights/".length);
    return fs.existsSync(path.join(root, "content/blog", `${slug}.mdx`));
  }
  return false;
}

const PUBLISHED = ["new-orleans", "syracuse", "oxford-ole-miss", "austin", "dallas"];

const SHARED = [
  ["/services/brand-ambassadors", "campus brand ambassador programs"],
  ["/insights/college-brand-ambassador-program", "ambassador programs for college students"],
  ["/insights/college-marketing-strategy", "college marketing strategies"],
  ["/insights/college-marketing-campaigns", "college advertising campaign management"],
  ["/insights/campus-brand-activation-agency", "campus brand activation planning"],
  ["/insights/campus-recruiting-marketing", "college recruitment advertising"],
  ["/insights/campus-product-launch", "campus brand rollout"],
  ["/pricing", "custom campaign pricing and quote scope"],
];

const CITY_EXTRA = {
  "new-orleans": [
    ["/insights/college-sports-marketing-agency", "college sports event marketing"],
    ["/insights/greek-life-marketing-agency", "sorority PR and Greek life programs"],
  ],
  syracuse: [
    ["/insights/college-event-marketing-agency", "college event marketing agency"],
    ["/insights/college-sports-marketing-agency", "college sports event marketing"],
  ],
  "oxford-ole-miss": [
    ["/insights/greek-life-marketing-agency", "sorority PR and Greek life programs"],
    ["/insights/college-sports-marketing-agency", "college sports event marketing"],
  ],
  austin: [["/insights/college-event-marketing-agency", "college event marketing agency"]],
  dallas: [["/insights/college-event-marketing-agency", "college event marketing agency"]],
};

const BANNED =
  /intern|student-run|campus network|schools a brief can name|ROAS|return on ad spend|\bviews\b|\bimpressions\b|\battendance\b|\bsales\b|Ole Miss|Tulane|Loyola|\bUNO\b|Stripz|Polymarket|STIZZY|Murda|Emo's|Riverside|UT Austin|\bLSU\b|calendly|cal\.com|tel:/i;

test("city pages render buyer-scope copy and owner-guide links", async () => {
  const { renderToStaticMarkup } = require("react-dom/server");
  const markets = loadTs("lib/campus-markets.ts");
  const guidesLib = loadTs("lib/campus-market-guides.ts");
  const { getPost } = loadTs("lib/content.ts");
  const cityPage = loadTs("app/campus-marketing/[slug]/page.tsx");

  for (const slug of PUBLISHED) {
    const market = markets.publishedMarket(slug);
    assert.ok(market, slug);
    const guides = guidesLib.cityBuyerGuides(market);
    const expectedAnswer = `Collegiate Agency runs campus marketing in ${market.city} for consumer brands reaching college students, not university admissions or enrollment. Campaigns are planned around each brief and quoted after scope review rather than published flat rates.`;

    assert.equal(guides.heading, `How brands run campus marketing in ${market.city}`);
    assert.equal(guides.answer, expectedAnswer);
    assert.equal(sentenceCount(guides.answer), 2, slug);
    assert.ok(wordCount(guides.answer) <= 40, `${slug} ${wordCount(guides.answer)}`);
    assert.equal(guides.linksHeading, `Campaign guides for ${market.city} buyers`);
    assert.match(guides.answer, /consumer brands/);
    assert.match(guides.answer, /university admissions or enrollment/);

    const expectedLinks = [...SHARED, ...CITY_EXTRA[slug]];
    assert.equal(guides.links.length, expectedLinks.length, slug);
    assert.deepEqual(
      guides.links.map((link) => [link.href, link.anchor]),
      expectedLinks,
    );
    const hrefs = guides.links.map((link) => link.href);
    assert.equal(new Set(hrefs).size, hrefs.length, slug);
    assert.equal(hrefs.includes("/insights/college-marketing-agency"), false, slug);

    const helperCopy = [
      guides.heading,
      guides.answer,
      guides.linksHeading,
      ...guides.links.flatMap((link) => [link.anchor, link.note]),
    ].join(" ");
    assert.equal(/\d/.test(helperCopy), false, `${slug} helper digits`);
    assert.equal(helperCopy.includes("$"), false, `${slug} helper price`);
    assert.equal(BANNED.test(helperCopy), false, `${slug} helper banned`);
    assert.equal(/beatbox/i.test(helperCopy), false, slug);
    assert.equal(/fraternit/i.test(helperCopy), false, `${slug} helper fraternity copy`);

    for (const link of guides.links) {
      assert.equal(routeExists(link.href), true, link.href);
      assert.equal(/beatbox|bumble|redbull|dazed\.com|bloom\.com/i.test(link.href), false, link.href);
      assert.equal(/^https?:/i.test(link.href), false, link.href);
      if (link.href.startsWith("/insights/")) {
        assert.ok(getPost(link.href.slice("/insights/".length)), link.href);
      }
    }

    const html = renderToStaticMarkup(await cityPage.default({ params: Promise.resolve({ slug }) }));
    const visible = visibleText(html);
    assert.match(html, new RegExp(`<h2[^>]*>[\\s\\S]*${guides.heading}`));
    assert.ok(visible.includes(guides.answer), slug);
    assert.match(html, new RegExp(`<h3[^>]*>${guides.linksHeading}</h3>`));
    assert.ok(visible.includes("consumer brands reaching college students"), slug);
    assert.ok(visible.includes("not university admissions or enrollment"), slug);

    const moneyLinks = [...html.matchAll(/href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .map((match) => match[1])
      .filter((href) => href === "/insights/college-marketing-agency");
    assert.equal(moneyLinks.length, 1, slug);

    for (const [href, anchor] of expectedLinks) {
      assert.match(html, new RegExp(`href="${href}"[\\s\\S]*?>\\s*${anchor}\\s*<`));
    }

    const pageHrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    for (const href of pageHrefs) {
      assert.equal(/^https?:/i.test(href), false, `${slug} ${href}`);
      assert.equal(/beatbox/i.test(href), false, href);
    }

    const newCopy = [
      guides.heading,
      guides.answer,
      guides.linksHeading,
      ...guides.links.flatMap((link) => [link.anchor, link.note]),
    ].join(" ");
    assert.equal(/\d/.test(newCopy), false, slug);
    assert.equal(newCopy.includes("$"), false, slug);
    assert.equal(BANNED.test(newCopy), false, `${slug} new copy banned`);
    assert.equal(/fraternit/i.test(newCopy), false, `${slug} rendered guide copy`);
    assert.equal(visible.includes(guides.heading), true, slug);
    assert.equal(visible.includes(guides.linksHeading), true, slug);
    if (guides.links.some((link) => link.href === "/insights/greek-life-marketing-agency")) {
      assert.equal(/fraternit/i.test(visible), false, `${slug} rendered greek copy`);
      assert.ok(visible.includes("Brand partnerships across sorority communities."), slug);
    }
    if (slug === "austin" || slug === "dallas") {
      assert.equal(/Night School/i.test(visible), false, slug);
    }

    const nodes = jsonLd(html);
    const types = nodes.flatMap((node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]));
    assert.ok(types.includes("Service"), types.join(","));
    assert.ok(types.includes("BreadcrumbList"));
    assert.equal(types.includes("FAQPage"), false, slug);
    assert.equal(types.includes("LocalBusiness"), false, slug);
    const serialized = JSON.stringify(nodes);
    assert.equal(serialized.includes("FAQPage"), false);
    assert.equal(serialized.includes("LocalBusiness"), false);
    assert.equal(serialized.includes("PostalAddress"), false);
    assert.equal(serialized.includes("CollegeOrUniversity"), false);
  }
});

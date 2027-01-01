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
  m.require = (id) =>
    id.startsWith("@/")
      ? load(resolveSrc(path.join(__dirname, "../src", id.slice(2))))
      : require(id);
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  m._compile(compiled, file);
  return m.exports;
}

function loadTs(rel) {
  return load(resolveSrc(path.join(__dirname, "../src", rel.replace(/\.tsx?$/, ""))));
}

function decode(html) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

const FAQ_SLUGS = fs
  .readdirSync(path.join(__dirname, "../content/blog"))
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => file.replace(/\.mdx$/, ""));

const LINK_SLUGS = {
  "campus-ambassador-content-rights": [
    ["/about", "Collegiate Agency"],
    ["/insights/college-brand-ambassador-program", "college brand ambassador program"],
    ["/pricing", "pricing page"],
  ],
  "campus-brand-activation-agency": [
    ["/about", "Collegiate Agency"],
    ["/pricing", "pricing page"],
    ["/insights/campus-marketing-agency-rfp", "campus marketing agency RFP checklist"],
    ["/services/product-placement", "product placement options"],
  ],
  "campus-event-accessibility-checklist": [
    ["/about", "Collegiate Agency"],
    ["/pricing", "pricing"],
    ["/insights/campus-brand-activation-agency", "campus brand activation agency checklist"],
  ],
  "campus-field-marketing-agency": [
    ["/about", "Collegiate Agency"],
    ["/pricing", "pricing page"],
    ["/insights/campus-brand-activation-agency", "campus brand activation agency checklist"],
  ],
};

const PAGE_FILES = {
  "/about": "src/app/about/page.tsx",
  "/pricing": "src/app/pricing/page.tsx",
  "/contact": "src/app/contact/page.tsx",
  "/services/events": "src/app/services/events/page.tsx",
  "/services/brand-ambassadors": "src/app/services/brand-ambassadors/page.tsx",
  "/services/product-placement": "src/app/services/product-placement/page.tsx",
};

test("commercial articles render one FAQPage whose text matches the visible FAQ", () => {
  const { getPost, posts } = loadTs("lib/content.ts");
  const { articleFaqSchemaItems } = loadTs("lib/article-faq.ts");
  const { ArticleFaq, FaqPageJsonLd } = loadTs("components/services/ServiceFaq.tsx");
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");

  const withFaq = posts.filter((post) => post.faq?.length);
  assert.deepEqual(
    withFaq.map((post) => post.slug).sort(),
    [...FAQ_SLUGS].sort(),
  );

  const page = fs.readFileSync(path.join(__dirname, "../src/app/insights/[slug]/page.tsx"), "utf8");
  assert.equal(page.match(/<FaqPageJsonLd /g).length, 1);
  assert.match(page, /<ArticleFaq items=\{post\.faq\} \/>/);
  assert.match(page, /id="faq"/);

  for (const slug of FAQ_SLUGS) {
    const post = getPost(slug);
    assert.ok(post?.faq, slug);
    const maxFaq =
      slug === "college-brand-ambassador-program"
        ? 7
        : slug === "college-sports-marketing-agency" || slug === "campus-product-launch" || slug === "spring-break-marketing-agency"
          ? 6
          : 5;
    assert.ok(post.faq.length >= 3 && post.faq.length <= maxFaq, `${slug} ${post.faq.length}`);
    const buyerFaq = new Set([
      "college-marketing-agency",
      "campus-brand-activation-agency",
      "college-experiential-marketing-agency",
      "student-housing-marketing-agency",
      "campus-field-marketing-agency",
      "college-tour-marketing",
    ]);
    const backfill = new Set([
      "hbcu-marketing-agency",
      "campus-product-sampling-agency",
      "campus-pop-up-activation",
      "college-event-marketing-agency",
      "multi-campus-brand-activation",
      "college-creator-marketing-agency",
      "college-sports-marketing-agency",
      "finals-week-marketing",
      "back-to-school-campus-activation",
    ]);
    const strikingDistanceFaq = new Set([
      "campus-influencers",
      "university-activations",
      "college-event-sponsorship",
      "campus-product-launch",
      "on-campus-product-sampling",
    ]);
    const ctrTitleMetaRevised = new Set([
      "college-marketing-agency",
      "college-experiential-marketing-agency",
      "campus-brand-activation-agency",
    ]);
    const ctrWaveTwo = new Set([
      "college-tour-marketing",
      "campus-field-marketing-agency",
      "student-housing-marketing-agency",
    ]);
    const internalLinksRevised = new Set([
      "campus-ambassador-content-rights",
      "campus-brand-activation-agency",
      "campus-event-accessibility-checklist",
      "campus-field-marketing-agency",
      "college-experiential-marketing-agency",
      "greek-life-marketing-agency",
      "spring-break-marketing-agency",
      "student-housing-marketing-agency",
    ]);
    const pageOneCtr = new Set([
      "college-tailgate-marketing-agency",
      "campus-marketing-agency-rfp",
    ]);
    const faqBatchThree = new Set([
      "campus-product-sampling-ideas",
      "student-brand-reps",
      "college-brand-ambassadors",
      "campus-activation-ideas",
      "college-festival-sponsorship",
      "college-brand-ambassador-program",
    ]);
    const run44 = new Set(["college-app-marketing-agency"]);
    const run45 = new Set(["spring-semester-campus-marketing"]);
    const run46 = new Set(["college-marketing-for-beauty-brands"]);
    const run47 = new Set(["college-marketing-for-beverage-brands"]);
    const run48 = new Set(["college-marketing-for-fintech-brands"]);
    const campusInfluencerAnchors = new Set([
      "student-ambassador-marketing",
      "student-influencer-marketing",
      "college-brand-ambassadors",
      "college-festival-sponsorship",
      "campus-activation-ideas",
      "student-brand-reps",
      "college-brand-ambassador-program",
    ]);
    const run76 = new Set(["campus-takeover-marketing"]);
    const run75 = new Set(["college-marketing-for-outdoor-brands"]);
    const run74 = new Set(["college-marketing-for-rideshare-brands"]);
    const run73 = new Set(["college-marketing-for-moving-and-storage-brands"]);
    const run72 = new Set(["college-marketing-for-pet-brands"]);
    const run71 = new Set(["college-marketing-for-saas-brands"]);
    const run70 = new Set(["college-marketing-for-insurance-brands"]);
    const run69 = new Set(["college-marketing-for-travel-brands"]);
    const run68 = new Set(["college-marketing-for-retail-brands"]);
    const run67 = new Set(["college-marketing-for-edtech-brands"]);
    const run66 = new Set(["college-nightlife-marketing"]);
    const run65 = new Set(["college-marketing-for-public-health-campaigns"]);
    const run64 = new Set(["college-marketing-for-micromobility-brands"]);
    const run63 = new Set(["college-marketing-for-telehealth-brands"]);
    const run62 = new Set(["college-campus-advertising"]);
    const run61 = new Set(["campus-recruiting-marketing"]);
    const run60 = new Set(["college-marketing-roi"]);
    const run59 = new Set(["college-marketing-for-cpg-brands"]);
    const run58 = new Set(["college-marketing-for-automotive-brands"]);
    const run57 = new Set(["college-marketing-for-consumer-electronics-brands"]);
    const run56 = new Set(["college-marketing-for-streaming-brands"]);
    const run55 = new Set(["college-marketing-for-telecom-brands"]);
    const run54 = new Set(["college-marketing-for-gaming-brands"]);
    const run53 = new Set(["college-marketing-for-fitness-brands"]);
    const run52 = new Set(["college-marketing-for-fashion-brands"]);
    const run51 = new Set(["college-street-team-marketing"]);
    const run50 = new Set(["college-marketing-campaigns"]);
    const run49 = new Set(["college-marketing-for-restaurant-brands"]);
    const contentRefresh = new Set([
      "campus-brand-activation-agency",
      "university-activations",
      "campus-product-sampling-ideas",
    ]);
    const wave2 = new Set([
      "campus-influencers",
      "campus-brand-activation-agency",
      "college-experiential-marketing-agency",
      "college-event-sponsorship",
      "student-housing-marketing-agency",
      "college-tailgate-marketing-agency",
      "campus-marketing-agency-rfp",
      "how-to-market-to-college-students",
      "gen-z-experiential-marketing",
      "college-tour-marketing",
      "spring-semester-campus-marketing",
      "college-marketing-strategy",
      "campus-field-marketing-agency",
    ]);
    const samplingCluster = new Set([
      "on-campus-product-sampling",
      "campus-product-sampling-ideas",
      "campus-product-launch",
      "university-activations",
    ]);
    const moneyPageLinks = new Set([
      "college-marketing-agency",
      "college-marketing-strategy",
      "how-to-market-to-college-students",
      "campus-marketing-agency-rfp",
      "college-experiential-marketing-agency",
      "college-tour-marketing",
    ]);
    const campusAgencyAnchors = new Set([
      "campus-marketing-agency-rfp",
      "switching-campus-marketing-agencies",
      "campus-field-marketing-agency",
      "college-experiential-marketing-agency",
    ]);
    const moneyPageInlinks = new Set([
      "university-activations",
      "campus-pop-up-activation",
      "college-tailgate-marketing-agency",
      "college-sports-marketing-agency",
      "college-creator-marketing-agency",
      "college-app-marketing-agency",
    ]);
    const streetTeamInlinks = new Set([
      "spring-break-marketing-agency",
      "on-campus-product-sampling",
      "gen-z-marketing",
    ]);
    const campaignInlinks = new Set([
      "college-marketing-strategy",
      "how-to-market-to-college-students",
      "college-event-marketing-agency",
    ]);
    const unindexedInlinks = new Set([
      "college-campus-advertising",
      "how-to-market-to-college-students",
      "college-marketing-campaigns",
      "college-street-team-marketing",
      "college-app-marketing-agency",
      "college-marketing-strategy",
      "campus-pop-up-activation",
      "college-experiential-marketing-agency",
      "back-to-school-campus-activation",
    ]);
    const answerFirst = new Set([
      "campus-brand-activation-agency",
      "campus-influencers",
      "university-activations",
      "college-marketing-strategy",
      "hbcu-marketing-agency",
      "greek-life-marketing-agency",
      "college-brand-ambassador-program",
      "campus-field-marketing-agency",
      "how-to-market-to-college-students",
    ]);
    const aeoAudit = new Set([
      "college-marketing-agency",
      "campus-influencers",
      "college-event-sponsorship",
      "campus-pop-up-activation",
      "college-tour-marketing",
      "college-marketing-for-fintech-brands",
      "college-marketing-roi",
      "college-marketing-for-beverage-brands",
      "college-event-marketing-agency",
    ]);
    const rankingDefenseDec21 = new Set([
      "campus-product-sampling-agency",
      "college-marketing-for-cpg-brands",
      "college-marketing-for-telecom-brands",
    ]);
    const rankingDefenseDec20 = new Set([
      "college-marketing-for-fitness-brands",
      "student-ambassador-marketing",
      "college-marketing-for-beauty-brands",
      "campus-product-sampling-ideas",
      "college-tour-marketing",
      "campus-event-accessibility-checklist",
      "multi-campus-brand-activation",
      "campus-event-cancellation-policy",
      "campus-marketing-agency-rfp",
      "campus-ambassador-content-rights",
      "campus-bookstore-product-placement",
    ]);
    const rankingDefenseDec19 = new Set([
      "switching-campus-marketing-agencies",
      "on-campus-product-sampling",
      "gen-z-marketing",
      "college-tailgate-marketing-agency",
      "college-festival-sponsorship",
      "spring-break-marketing-agency",
      "finals-week-marketing",
      "college-marketing-for-fashion-brands",
      "gen-z-experiential-marketing",
    ]);
    const rankingDefenseDec18 = new Set([
      "college-creator-marketing-agency",
      "campus-product-launch",
      "spring-semester-campus-marketing",
      "campus-event-staffing-agency",
      "campus-activation-ideas",
      "student-influencer-marketing",
      "student-brand-reps",
      "college-marketing-for-streaming-brands",
    ]);
    const rankingDefenseJan1 = new Set([
      "college-campus-advertising",
      "college-nightlife-marketing",
      "college-sports-marketing-agency",
      "college-marketing-for-micromobility-brands",
    ]);
    const revisedOn = rankingDefenseJan1.has(slug)
      ? "2027-01-01"
      : rankingDefenseDec21.has(slug)
      ? "2026-12-21"
      : rankingDefenseDec20.has(slug)
      ? "2026-12-20"
      : rankingDefenseDec19.has(slug)
      ? "2026-12-19"
      : rankingDefenseDec18.has(slug)
      ? "2026-12-18"
      : run76.has(slug)
      ? "2026-12-31"
      : run75.has(slug)
      ? "2026-12-30"
      : run74.has(slug)
      ? "2026-12-28"
      : run73.has(slug)
      ? "2026-12-27"
      : run72.has(slug)
      ? "2026-12-25"
      : run71.has(slug)
      ? "2026-12-24"
      : run70.has(slug)
      ? "2026-12-22"
      : run69.has(slug)
      ? "2026-12-21"
      : run68.has(slug)
      ? "2026-12-19"
      : run67.has(slug)
      ? "2026-12-18"
      : answerFirst.has(slug)
      ? "2026-12-17"
      : aeoAudit.has(slug)
      ? "2026-12-16"
      : slug === "college-sports-marketing-agency" || run66.has(slug)
      ? "2026-12-16"
      : run65.has(slug)
      ? "2026-12-15"
      : run64.has(slug)
      ? "2026-12-13"
      : unindexedInlinks.has(slug)
      ? "2026-12-13"
      : run63.has(slug)
      ? "2026-12-12"
      : run62.has(slug)
      ? "2026-12-10"
      : contentRefresh.has(slug)
      ? "2026-12-10"
      : run61.has(slug)
      ? "2026-12-09"
      : run60.has(slug)
      ? "2026-12-07"
      : run59.has(slug)
      ? "2026-12-06"
      : run58.has(slug)
      ? "2026-12-04"
      : run57.has(slug)
      ? "2026-12-03"
      : campaignInlinks.has(slug)
      ? "2026-12-02"
      : run56.has(slug)
      ? "2026-12-01"
      : run55.has(slug)
      ? "2026-11-30"
      : streetTeamInlinks.has(slug)
      ? "2026-11-28"
      : run54.has(slug)
      ? "2026-11-28"
      : run53.has(slug)
      ? "2026-11-27"
      : moneyPageInlinks.has(slug)
      ? "2026-11-26"
      : campusAgencyAnchors.has(slug)
      ? "2026-11-25"
      : run52.has(slug)
      ? "2026-11-25"
      : run51.has(slug)
      ? "2026-11-24"
      : slug === "campus-brand-activation-agency"
      ? "2026-11-24"
      : slug === "student-housing-marketing-agency"
      ? "2026-11-23"
      : run50.has(slug)
      ? "2026-11-22"
      : campusInfluencerAnchors.has(slug)
      ? "2026-11-22"
      : run49.has(slug)
      ? "2026-11-21"
      : wave2.has(slug)
      ? "2026-11-18"
      : samplingCluster.has(slug)
      ? "2026-11-18"
      : run47.has(slug)
      ? "2026-11-18"
      : run48.has(slug)
      ? "2026-11-19"
      : slug === "college-marketing-agency"
      ? "2026-12-13"
      : run46.has(slug)
      ? "2026-11-18"
      : moneyPageLinks.has(slug)
      ? "2026-11-17"
      : run45.has(slug)
      ? "2026-11-15"
      : run44.has(slug) || faqBatchThree.has(slug)
      ? "2026-11-13"
      : buyerFaq.has(slug)
      ? "2026-11-12"
      : slug === "hbcu-marketing-agency"
      ? "2026-11-25"
      : backfill.has(slug)
      ? "2026-11-11"
      : strikingDistanceFaq.has(slug)
      ? "2026-11-11"
      : pageOneCtr.has(slug)
      ? "2026-11-10"
      : internalLinksRevised.has(slug)
      ? "2026-11-09"
      : ctrWaveTwo.has(slug)
        ? "2026-11-06"
        : ctrTitleMetaRevised.has(slug)
          ? "2026-11-03"
          : "2026-10-23";
    assert.equal(post.dateModified, revisedOn, slug);
    const schemaItems = articleFaqSchemaItems(post.faq);
    const html = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(FaqPageJsonLd, { items: schemaItems, path: `/insights/${slug}` }),
        React.createElement(ArticleFaq, { items: post.faq }),
      ),
    );
    const blocks = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
    assert.equal(blocks.length, 1, `${slug} should emit one JSON-LD script`);
    assert.equal((html.match(/"@type":"FAQPage"/g) || []).length, 1, slug);
    const data = JSON.parse(blocks[0].replace(/^<script type="application\/ld\+json">/, "").replace(/<\/script>$/, ""));
    assert.equal(data["@type"], "FAQPage");
    assert.equal(data["@id"], `https://collegiateagency.com/insights/${slug}#faq`);
    assert.equal(data.mainEntity.length, post.faq.length);
    const questions = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((match) => decode(match[1]));
    const answers = [...html.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((match) => decode(match[1]));
    assert.deepEqual(questions, post.faq.map((item) => item.question));
    data.mainEntity.forEach((entity, index) => {
      assert.equal(entity["@type"], "Question");
      assert.equal(entity.name, questions[index]);
      assert.equal(entity.acceptedAnswer.text, answers[index]);
      assert.equal(entity.acceptedAnswer.text, schemaItems[index].answer);
      const words = entity.acceptedAnswer.text.split(/\s+/).filter(Boolean);
      assert.ok(words.length >= 40 && words.length <= 80, `${slug} ${entity.name} (${words.length})`);
      assert.match(entity.acceptedAnswer.text, /Collegiate Agency/);
      assert.doesNotMatch(
        entity.acceptedAnswer.text,
        /Celsius|NÜTRL|NUTRL|SOS Consultants|11x|1,200|100K|testimonial|years of/i,
      );
    });
  }
});

test("striking-distance articles render one FAQPage whose Q&A matches the visible FAQ", () => {
  const { getPost } = loadTs("lib/content.ts");
  const { articleFaqSchemaItems } = loadTs("lib/article-faq.ts");
  const { insightTopicLastModified } = loadTs("lib/insight-topics.ts");
  const { ArticleFaq, FaqPageJsonLd } = loadTs("components/services/ServiceFaq.tsx");
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const page = fs.readFileSync(path.join(__dirname, "../src/app/insights/[slug]/page.tsx"), "utf8");
  assert.equal(page.match(/<FaqPageJsonLd /g).length, 1);
  assert.match(page, /<ArticleFaq items=\{post\.faq\} \/>/);

  const slugs = {
    "campus-influencers": [
      /how do you do influencer marketing for college students/i,
      /campus influencers/i,
      /campus creators/i,
    ],
    "university-activations": [
      /campus activations/i,
      /on-campus activation/i,
      /university activation/i,
      /student activations/i,
      /brand activation strategies for academic programs/i,
    ],
    "college-event-sponsorship": [/college event sponsorship/i, /sponsorship for college events/i],
    "campus-product-launch": [/campus product launch/i, /campus launch/i],
    "on-campus-product-sampling": [/student product sampling/i, /student product samples/i],
  };
  const hubs = {
    "student-influencers": "2026-12-18",
    "campus-events-and-activations": "2026-12-20",
  };

  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2027-01-01T00:00:00.000Z");
  for (const [topic, stamp] of Object.entries(hubs)) {
    assert.equal(insightTopicLastModified(topic), stamp, topic);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/topics/${topic}`).lastModified.toISOString(),
      `${stamp > "2026-11-16" ? stamp : "2026-11-16"}T00:00:00.000Z`,
      topic,
    );
  }
  assert.equal(getPost("gen-z-marketing").dateModified, "2026-12-19");
  assert.equal(getPost("gen-z-experiential-marketing").dateModified, "2026-12-19");

  for (const [slug, patterns] of Object.entries(slugs)) {
    const post = getPost(slug);
    assert.ok(post?.faq, slug);
    assert.ok(post.faq.length >= 4 && post.faq.length <= 6, `${slug} ${post.faq.length}`);
    const samplingRevised = new Set([
      "on-campus-product-sampling",
      "university-activations",
      "campus-product-launch",
    ]);
    const revised =
      slug === "on-campus-product-sampling"
        ? "2026-12-19"
        : slug === "university-activations"
          ? "2026-12-17"
          : slug === "campus-influencers"
            ? "2026-12-17"
            : slug === "college-event-sponsorship"
            ? "2026-12-16"
            : slug === "campus-product-launch"
              ? "2026-12-18"
              : "2026-11-18";
    assert.equal(post.dateModified, revised, slug);
    assert.equal(post.date === "2026-11-11", false, slug);
    const schemaItems = articleFaqSchemaItems(post.faq);
    const html = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(FaqPageJsonLd, { items: schemaItems, path: `/insights/${slug}` }),
        React.createElement(ArticleFaq, { items: post.faq }),
      ),
    );
    const blocks = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
    assert.equal(blocks.length, 1, slug);
    assert.equal((html.match(/"@type":"FAQPage"/g) || []).length, 1, slug);
    const data = JSON.parse(blocks[0].replace(/^<script type="application\/ld\+json">/, "").replace(/<\/script>$/, ""));
    assert.equal(data["@type"], "FAQPage");
    assert.equal(data["@id"], `https://collegiateagency.com/insights/${slug}#faq`);
    assert.equal(data.mainEntity.length, post.faq.length);
    const questions = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((match) => decode(match[1]));
    const answers = [...html.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((match) => decode(match[1]));
    assert.deepEqual(questions, post.faq.map((item) => item.question));
    assert.deepEqual(answers, schemaItems.map((item) => item.answer));
    data.mainEntity.forEach((entity, index) => {
      assert.equal(entity.name, questions[index]);
      assert.equal(entity.acceptedAnswer.text, answers[index]);
    });
    const visible = `${questions.join(" ")} ${answers.join(" ")}`;
    for (const pattern of patterns) assert.match(visible, pattern, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      `${revised}T00:00:00.000Z`,
      slug,
    );
  }
});

test("next striking-distance articles render one FAQPage from the rewritten FAQ", () => {
  const { getPost } = loadTs("lib/content.ts");
  const { articleFaqSchemaItems } = loadTs("lib/article-faq.ts");
  const { insightTopicLastModified } = loadTs("lib/insight-topics.ts");
  const { ArticleFaq, FaqPageJsonLd } = loadTs("components/services/ServiceFaq.tsx");
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const page = fs.readFileSync(path.join(__dirname, "../src/app/insights/[slug]/page.tsx"), "utf8");
  assert.equal(page.match(/<FaqPageJsonLd /g).length, 1);
  assert.equal(page.match(/<ArticleFaq /g).length, 1);

  const slugs = {
    "college-marketing-agency": [
      /college marketing agency/i,
      /agency college marketing/i,
      /campus marketing agency/i,
      /college ad agency/i,
      /campus marketing providers should brands compare for college campaigns/i,
    ],
    "campus-brand-activation-agency": [
      /brand activation agency that specializes in universities and colleges/i,
      /campus brand activation agency/i,
      /campus activation/i,
      /on-campus activation/i,
      /experiential brand activation for universities/i,
      /brand activation campaign checklist/i,
      /university brand activation/i,
    ],
    "college-experiential-marketing-agency": [
      /experiential marketing in college campuses/i,
      /college experiential marketing agency/i,
      /college experiential marketing/i,
    ],
    "student-housing-marketing-agency": [
      /student housing marketing company/i,
      /student housing marketing agency/i,
      /student housing online marketing/i,
      /student housing digital marketing/i,
    ],
    "campus-field-marketing-agency": [/campus marketing specialists/i, /campus field marketing/i],
    "college-tour-marketing": [/college tour marketing/i, /10-campus tour/i, /localized creative/i, /short-run retail/i],
  };
  const published = {
    "college-marketing-agency": "2026-07-29",
    "campus-brand-activation-agency": "2026-10-13",
    "college-experiential-marketing-agency": "2026-10-20",
    "student-housing-marketing-agency": "2026-10-26",
    "campus-field-marketing-agency": "2026-10-15",
    "college-tour-marketing": "2026-08-14",
  };
  const hubs = {
    "campus-events-and-activations": "2026-12-20",
    "student-influencers": "2026-12-18",
  };

  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2027-01-01T00:00:00.000Z");
  for (const [topic, stamp] of Object.entries(hubs)) {
    assert.equal(insightTopicLastModified(topic), stamp, topic);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/topics/${topic}`).lastModified.toISOString(),
      `${stamp > "2026-11-16" ? stamp : "2026-11-16"}T00:00:00.000Z`,
      topic,
    );
  }

  for (const [slug, patterns] of Object.entries(slugs)) {
    const post = getPost(slug);
    assert.ok(post?.faq, slug);
    assert.equal(post.faq.length, 5, slug);
    const moneyPageRevised = new Set([
      "college-marketing-agency",
      "college-experiential-marketing-agency",
      "college-tour-marketing",
    ]);
    const revised = slug === "college-experiential-marketing-agency"
      ? "2026-12-13"
      : slug === "campus-field-marketing-agency"
      ? "2026-12-17"
      : slug === "campus-brand-activation-agency"
      ? "2026-12-17"
      : slug === "student-housing-marketing-agency"
      ? "2026-11-23"
      : slug === "college-tour-marketing"
      ? "2026-12-20"
      : slug === "college-marketing-agency"
      ? "2026-12-16"
      : "2026-11-18";
    assert.equal(post.dateModified, revised, slug);
    assert.equal(post.date, published[slug], slug);
    assert.equal(post.author, "Shane Michelon", slug);
    const schemaItems = articleFaqSchemaItems(post.faq);
    const html = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(FaqPageJsonLd, { items: schemaItems, path: `/insights/${slug}` }),
        React.createElement(ArticleFaq, { items: post.faq }),
      ),
    );
    const blocks = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
    assert.equal(blocks.length, 1, slug);
    assert.equal((html.match(/"@type":"FAQPage"/g) || []).length, 1, slug);
    const data = JSON.parse(blocks[0].replace(/^<script type="application\/ld\+json">/, "").replace(/<\/script>$/, ""));
    assert.equal(data["@type"], "FAQPage");
    assert.equal(data["@id"], `https://collegiateagency.com/insights/${slug}#faq`);
    assert.equal(data.mainEntity.length, post.faq.length);
    const questions = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((match) => decode(match[1]));
    const answers = [...html.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((match) => decode(match[1]));
    assert.deepEqual(questions, post.faq.map((item) => item.question));
    assert.deepEqual(answers, schemaItems.map((item) => item.answer));
    data.mainEntity.forEach((entity, index) => {
      assert.equal(entity.name, questions[index]);
      assert.equal(entity.acceptedAnswer.text, answers[index]);
    });
    const visible = `${questions.join(" ")} ${answers.join(" ")}`;
    for (const pattern of patterns) assert.match(visible, pattern, slug);
    assert.doesNotMatch(visible.replaceAll("$1,000 to $150,000", ""), /1,000|intern|agency for students/i, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      `${revised}T00:00:00.000Z`,
      slug,
    );
  }

  const tour = getPost("college-tour-marketing");
  const tourText = tour.faq.map((item) => `${item.question} ${item.answer}`).join(" ");
  assert.match(tourText, /does not publish a 10-campus tour package or a daily attendee capacity/i);
  assert.match(tourText, /does not publish a separate short-run retail activation package/i);
  assert.match(tourText, /four campuses/);
});

test("third striking-distance batch renders one FAQPage from the rewritten FAQ", () => {
  const { getPost } = loadTs("lib/content.ts");
  const { articleFaqSchemaItems } = loadTs("lib/article-faq.ts");
  const { insightTopicLastModified } = loadTs("lib/insight-topics.ts");
  const { servicePageSeo } = loadTs("lib/service-faqs.ts");
  const { ArticleFaq, FaqPageJsonLd } = loadTs("components/services/ServiceFaq.tsx");
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const page = fs.readFileSync(path.join(__dirname, "../src/app/insights/[slug]/page.tsx"), "utf8");
  const eventsPage = fs.readFileSync(path.join(__dirname, "../src/app/services/events/page.tsx"), "utf8");
  const servicePage = fs.readFileSync(path.join(__dirname, "../src/components/services/ServicePage.tsx"), "utf8");
  assert.equal(page.match(/<FaqPageJsonLd /g).length, 1);
  assert.equal(page.match(/<ArticleFaq /g).length, 1);
  assert.equal(eventsPage.match(/<FaqPageJsonLd /g) || [].length, 0);
  assert.equal(servicePage.match(/<FaqPageJsonLd /g).length, 1);

  const slugs = {
    "campus-product-sampling-ideas": [
      /campus product sampling ideas/i,
      /product sampling at a university/i,
      /on-campus product sampling agency/i,
      /college sampling programs/i,
      /campus product sampling/i,
      /creative sampling ideas/i,
      /venue-based product sampling/i,
      /unique sampling/i,
    ],
    "student-brand-reps": [/student brand reps/i, /field brief/i, /30 days/i],
    "college-brand-ambassadors": [
      /college brand ambassadors/i,
      /campus brand ambassadors/i,
      /brand ambassador for college students/i,
    ],
    "campus-activation-ideas": [
      /campus activation ideas/i,
      /campus activation mean/i,
      /college campus activation/i,
      /school activation campaigns/i,
    ],
    "college-festival-sponsorship": [
      /sponsors for a college fest/i,
      /festival sponsorship activations/i,
      /college fest sponsorship/i,
      /college festival sponsorship/i,
    ],
    "college-brand-ambassador-program": [
      /collegiate ambassador programs/i,
      /collegiate ambassador/i,
      /paid college ambassador programs/i,
      /campus ambassador programs/i,
      /paid ambassador program/i,
    ],
  };
  const published = {
    "campus-product-sampling-ideas": "2026-08-26",
    "student-brand-reps": "2026-08-03",
    "college-brand-ambassadors": "2026-08-12",
    "campus-activation-ideas": "2026-09-03",
    "college-festival-sponsorship": "2026-08-30",
    "college-brand-ambassador-program": "2026-08-24",
  };
  const hubs = {
    "campus-events-and-activations": "2026-12-20",
    "student-influencers": "2026-12-18",
  };

  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2027-01-01T00:00:00.000Z");
  assert.equal(
    byLoc.get("https://collegiateagency.com/services/events").lastModified.toISOString(),
    `${loadTs("lib/route-updated.ts").STATIC_ROUTE_UPDATED["/services/events"]}T00:00:00.000Z`,
  );
  for (const [topic, stamp] of Object.entries(hubs)) {
    assert.equal(insightTopicLastModified(topic), stamp, topic);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/topics/${topic}`).lastModified.toISOString(),
      `${stamp > "2026-11-16" ? stamp : "2026-11-16"}T00:00:00.000Z`,
      topic,
    );
  }
  assert.equal(getPost("gen-z-marketing").dateModified, "2026-12-19");
  assert.equal(getPost("gen-z-experiential-marketing").dateModified, "2026-12-19");
  assert.equal(getPost("hbcu-marketing-agency").dateModified, "2026-12-17");
  assert.equal(getPost("greek-life-marketing-agency").dateModified, "2026-12-17");
  assert.equal(getPost("campus-product-sampling-agency").dateModified, "2026-12-21");

  for (const [slug, patterns] of Object.entries(slugs)) {
    const post = getPost(slug);
    assert.ok(post?.faq, slug);
    assert.equal(post.faq.length, slug === "college-brand-ambassador-program" ? 7 : 5, slug);
    const revised =
      slug === "college-brand-ambassador-program"
        ? "2026-12-17"
        : slug === "campus-product-sampling-ideas"
          ? "2026-12-20"
            : slug === "campus-activation-ideas" || slug === "student-brand-reps"
            ? "2026-12-18"
            : slug === "college-festival-sponsorship"
            ? "2026-12-19"
            : "2026-11-22";
    assert.equal(post.dateModified, revised, slug);
    assert.equal(post.date, published[slug], slug);
    assert.equal(post.author, "Shane Michelon", slug);
    const source = fs.readFileSync(path.join(__dirname, `../content/blog/${slug}.mdx`), "utf8");
    assert.match(source, /^author: Collegiate Agency$/m, slug);
    const schemaItems = articleFaqSchemaItems(post.faq);
    const html = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(FaqPageJsonLd, { items: schemaItems, path: `/insights/${slug}` }),
        React.createElement(ArticleFaq, { items: post.faq }),
      ),
    );
    const blocks = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
    assert.equal(blocks.length, 1, slug);
    assert.equal((html.match(/"@type":"FAQPage"/g) || []).length, 1, slug);
    const data = JSON.parse(blocks[0].replace(/^<script type="application\/ld\+json">/, "").replace(/<\/script>$/, ""));
    assert.equal(data["@type"], "FAQPage");
    assert.equal(data["@id"], `https://collegiateagency.com/insights/${slug}#faq`);
    assert.equal(data.mainEntity.length, post.faq.length);
    const questions = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((match) => decode(match[1]));
    const answers = [...html.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((match) => decode(match[1]));
    assert.deepEqual(questions, post.faq.map((item) => item.question));
    assert.deepEqual(answers, schemaItems.map((item) => item.answer));
    data.mainEntity.forEach((entity, index) => {
      assert.equal(entity.name, questions[index]);
      assert.equal(entity.acceptedAnswer.text, answers[index]);
    });
    const visible = `${questions.join(" ")} ${answers.join(" ")}`;
    for (const pattern of patterns) assert.match(visible, pattern, slug);
    assert.doesNotMatch(visible.replaceAll("$1,000 to $150,000", ""), /1,000|intern|agency for students/i, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      `${revised}T00:00:00.000Z`,
      slug,
    );
  }

  const events = servicePageSeo("events");
  assert.equal(events.faqs.length, 7);
  const eventVisible = events.faqs.map((item) => `${item.question} ${item.answer}`).join(" ");
  for (const pattern of [
    /campus activations/i,
    /on-campus activation/i,
    /college event marketing/i,
    /college activations/i,
    /university activation/i,
    /school activations/i,
    /sponsorship for college events/i,
    /end-to-end brand activation programs for higher education institutions/i,
    /event-based branding for higher education/i,
    /sponsorship activation agency/i,
    /festival sponsorship activations/i,
    /sponsorship event activation services/i,
  ]) {
    assert.match(eventVisible, pattern);
  }
  assert.doesNotMatch(eventVisible, /intern|agency for students/i);
  const eventHtml = renderToStaticMarkup(
    React.createElement(FaqPageJsonLd, { items: events.faqs, path: "/services/events" }),
  );
  assert.equal((eventHtml.match(/"@type":"FAQPage"/g) || []).length, 1);
});

test("newly linked articles point at routes that exist", () => {
  const { getPost } = loadTs("lib/content.ts");
  for (const [slug, expected] of Object.entries(LINK_SLUGS)) {
    const post = getPost(slug);
    assert.ok(post, slug);
    const html = post.body
      .map((block) => {
        if (block.type === "p") return block.html;
        if (block.type === "ul" || block.type === "ol") return block.items.join(" ");
        if (block.type === "table") return [...block.columns, ...block.rows.flat()].join(" ");
        return "";
      })
      .join("\n");
    const links = [...html.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: decode(match[2]),
    }));
    for (const [href, anchor] of expected) {
      assert.ok(
        links.some((link) => link.href === href && link.anchor === anchor),
        `${slug} missing ${href} (${anchor})`,
      );
      if (href.startsWith("/insights/")) {
        assert.ok(getPost(href.slice("/insights/".length)), href);
      } else {
        const file = PAGE_FILES[href];
        assert.ok(file, href);
        assert.ok(fs.existsSync(path.join(__dirname, "..", file)), href);
      }
    }
  }
});

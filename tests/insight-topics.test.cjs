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

const RESERVED_PHRASE = /how to market to gen z/i;
const SERVICE_PATHS = new Set([
  "/services/brand-ambassadors",
  "/services/events",
  "/services/product-placement",
  "/pricing",
]);

test("topic hubs have unique titles, brand copy, and a safe unmapped fallback", () => {
  const { posts, getPost } = loadTs("lib/content.ts");
  const { resolveDocumentTitle, TITLE_LIMIT, pageMetadata } = loadTs("lib/seo.ts");
  const {
    insightTopics,
    insightTopicAssignments,
    insightTopicPath,
    postsForInsightTopic,
    topicForPost,
    articleBreadcrumbItems,
    insightTopicLastModified,
    insightTopicSitemapLastModified,
    INSIGHT_TOPICS_UPDATED,
    INSIGHT_TOPIC_CONTENT_UPDATED,
    RETIRED_INSIGHT_TOPIC_OWNERS,
  } = loadTs("lib/insight-topics.ts");
  const { assertInsightArticleSlug } = loadTs("lib/blog-files.ts");

  assert.equal(insightTopics.length, 2);
  assert.equal(insightTopics.some((topic) => /gen-?z/i.test(topic.slug)), false);

  const { PRICING_DOCUMENT_TITLE } = loadTs("lib/pricing-page.ts");
  const documentTitles = insightTopics.map((topic) => resolveDocumentTitle(topic.title).text);
  assert.equal(new Set(documentTitles).size, documentTitles.length);
  const articleTitles = new Set(posts.map((post) => resolveDocumentTitle(post.metaTitle ?? post.title).text));
  const pageTitles = [
    "College Brand Ambassador Agency",
    "Campus Event Marketing for Brands",
    "Greek life product placement",
    "Campus Marketing Insights for Brands",
    "Campus Marketing Agency for Brands",
  ].map((lead) => resolveDocumentTitle(lead).text);
  pageTitles.push(PRICING_DOCUMENT_TITLE);

  for (const topic of insightTopics) {
    const title = resolveDocumentTitle(topic.title).text;
    assert.ok(title.length <= TITLE_LIMIT, `${title} (${title.length})`);
    assert.ok(title.includes("Collegiate Agency"), title);
    assert.equal(articleTitles.has(title), false, title);
    assert.equal(pageTitles.includes(title), false, title);
    assert.ok(topic.description.length > 40 && topic.description.length <= 160, `${topic.slug} ${topic.description.length}`);
    assert.match(topic.description, /Collegiate Agency/);
    assert.match(topic.intro, /brands hire/);
    assert.match(topic.intro, /college students/);
    const copy = [topic.title, topic.description, topic.heading, topic.intro, topic.breadcrumb, topic.navLabel, topic.serviceLabel, topic.ogTitle, topic.ogAccent].join("\n");
    assert.doesNotMatch(copy, RESERVED_PHRASE, topic.slug);
    assert.doesNotMatch(copy, /intern/i, topic.slug);
    assert.doesNotMatch(copy, /agency for students/i, topic.slug);
    assert.ok(SERVICE_PATHS.has(topic.serviceHref), topic.serviceHref);
    assert.equal(insightTopicPath(topic.slug), `/insights/topics/${topic.slug}`);
    assert.ok(postsForInsightTopic(topic.slug).length >= 1, topic.slug);
    const meta = pageMetadata({ title: topic.title, description: topic.description, path: insightTopicPath(topic.slug) });
    assert.equal(meta.title.absolute, title);
    assert.equal(meta.description, topic.description);
    assert.equal(meta.alternates.canonical, insightTopicPath(topic.slug));
    assert.equal(meta.openGraph.title.absolute, title);
    assert.equal(meta.openGraph.description, topic.description);
    assert.equal(meta.openGraph.url, `https://collegiateagency.com${insightTopicPath(topic.slug)}`);
    assert.equal(meta.twitter.title.absolute, title);
    assert.equal(meta.twitter.description, topic.description);
    assert.equal(meta.images, undefined);
  }

  const retiredArticles = [
    "college-brand-ambassador-program",
    "college-brand-ambassadors",
    "student-ambassador-marketing",
    "student-brand-reps",
    "campus-ambassador-content-rights",
    "campus-product-sampling-ideas",
    "on-campus-product-sampling",
    "college-welcome-bag-inserts",
    "campus-bookstore-product-placement",
    "greek-life-marketing-agency",
    "campus-product-launch",
    "campus-product-sampling-agency",
    "college-event-sponsorship",
    "college-festival-sponsorship",
    "college-tailgate-marketing-agency",
    "college-tour-marketing",
    "spring-break-marketing-agency",
    "college-sports-marketing-agency",
    "college-marketing-strategy",
    "how-to-market-to-college-students",
    "gen-z-marketing",
    "gen-z-experiential-marketing",
    "college-marketing-agency",
    "campus-marketing-agency-rfp",
    "switching-campus-marketing-agencies",
    "campus-field-marketing-agency",
    "student-housing-marketing-agency",
    "hbcu-marketing-agency",
    "multi-campus-brand-activation",
    "college-app-marketing-agency",
    "college-marketing-for-beauty-brands",
    "college-marketing-for-beverage-brands",
    "college-marketing-for-fintech-brands",
    "college-marketing-for-restaurant-brands",
  ];

  const expected = {
    "campus-events-and-activations": [
      "campus-activation-ideas",
      "university-activations",
      "campus-brand-activation-agency",
      "campus-event-accessibility-checklist",
      "campus-event-cancellation-policy",
      "campus-event-staffing-agency",
      "college-experiential-marketing-agency",
      "why-welcome-week-is-the-highest-leverage-moment-on-campus",
      "campus-pop-up-activation",
      "college-event-marketing-agency",
      "back-to-school-campus-activation",
      "spring-semester-campus-marketing",
      "finals-week-marketing",
    ],
    "student-influencers": ["campus-influencers", "student-influencer-marketing", "college-creator-marketing-agency"],
  };

  for (const [topicSlug, articles] of Object.entries(expected)) {
    for (const articleSlug of articles) {
      assert.equal(insightTopicAssignments[articleSlug], topicSlug, articleSlug);
      assert.equal(topicForPost(getPost(articleSlug)).slug, topicSlug);
    }
    assert.deepEqual(
      postsForInsightTopic(topicSlug).map((post) => post.slug).sort(),
      [...articles].sort(),
    );
  }

  for (const articleSlug of retiredArticles) {
    assert.equal(insightTopicAssignments[articleSlug], undefined, articleSlug);
    assert.equal(topicForPost(getPost(articleSlug)), undefined, articleSlug);
    const crumbs = articleBreadcrumbItems(getPost(articleSlug)).map((item) => item.path);
    assert.equal(crumbs.some((path) => path.startsWith("/insights/topics/")), false, articleSlug);
  }
  for (const slug of Object.keys(RETIRED_INSIGHT_TOPIC_OWNERS)) {
    assert.equal(insightTopics.some((topic) => topic.slug === slug), false, slug);
  }

  assert.equal(topicForPost({ slug: "future-article-without-a-topic" }), undefined);
  assert.equal(topicForPost({ slug: "future-article-without-a-topic", topic: "not-a-hub" }), undefined);
  assert.equal(topicForPost({ slug: "future-article-without-a-topic", topic: "campus-sponsorship" }), undefined);
  assert.equal(topicForPost({ slug: "future-article-without-a-topic", topic: "student-influencers" }).slug, "student-influencers");
  assert.equal(
    topicForPost({ slug: "college-brand-ambassadors", topic: "student-influencers" }).slug,
    "student-influencers",
  );

  const ambassador = getPost("college-brand-ambassadors");
  assert.deepEqual(
    articleBreadcrumbItems(ambassador).map((item) => item.path),
    ["/", "/insights", "/insights/college-brand-ambassadors"],
  );
  const influencer = getPost("campus-influencers");
  assert.deepEqual(
    articleBreadcrumbItems(influencer).map((item) => item.path),
    ["/", "/insights", "/insights/topics/student-influencers", "/insights/campus-influencers"],
  );
  assert.deepEqual(
    articleBreadcrumbItems({ slug: "future-article-without-a-topic", title: "Future" }).map((item) => item.name),
    ["Home", "Insights", "Future"],
  );

  assert.throws(() => assertInsightArticleSlug("topics", "topics.mdx"), /reserved slug/);
  assert.equal(posts.some((post) => post.slug === "topics"), false);
  assert.ok(insightTopicLastModified("student-influencers") >= INSIGHT_TOPICS_UPDATED);
  assert.equal(INSIGHT_TOPIC_CONTENT_UPDATED, "2026-12-22");
  const expectedLastMod = {
    "campus-events-and-activations": "2026-12-22",
    "student-influencers": "2026-12-22",
  };
  for (const topic of insightTopics) {
    assert.equal(insightTopicSitemapLastModified(topic.slug), expectedLastMod[topic.slug], topic.slug);
  }

  const source = fs.readFileSync(path.join(__dirname, "../src/lib/insight-topics.ts"), "utf8");
  assert.doesNotMatch(source, RESERVED_PHRASE);
  const hubPage = fs.readFileSync(path.join(__dirname, "../src/app/insights/topics/[slug]/page.tsx"), "utf8");
  assert.equal((hubPage.match(/<FaqPageJsonLd /g) || []).length, 1);
  assert.equal((hubPage.match(/<ServiceFaq /g) || []).length, 1);
  assert.match(hubPage, /CollectionPageJsonLd/);
  assert.match(hubPage, /BreadcrumbJsonLd/);
  assert.match(hubPage, /topic\.serviceHref/);
  assert.match(hubPage, /Explore owner guides/);
  assert.match(hubPage, /INSIGHT_TOPIC_OWNER_LINKS/);
  const index = fs.readFileSync(path.join(__dirname, "../src/app/insights/page.tsx"), "utf8");
  assert.match(index, /insightTopics\.map/);
  assert.match(index, /insightTopicPath\(topic\.slug\)/);
  assert.match(index, /CollectionPageJsonLd/);
  assert.match(index, /BreadcrumbJsonLd/);
  assert.match(index, /posts\.map\(\(post\) => \(\{ name: post\.title, path: `\/insights\/\$\{post\.slug\}` \}\)\)/);
  const article = fs.readFileSync(path.join(__dirname, "../src/app/insights/[slug]/page.tsx"), "utf8");
  assert.match(article, /articleBreadcrumbItems\(post\)/);
  assert.match(article, /insightTopicPath\(topic\.slug\)/);
  const publisher = fs.readFileSync(path.join(__dirname, "../scripts/collegiate_seo_autopublish.py"), "utf8");
  assert.match(publisher, /reserved-slug/);
});

test("sitemap, llms.txt, and llms-full.txt list every topic hub", async () => {
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const { insightTopics, insightTopicPath, insightTopicSitemapLastModified } = loadTs("lib/insight-topics.ts");
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  for (const topic of insightTopics) {
    const url = `https://collegiateagency.com${insightTopicPath(topic.slug)}`;
    const entry = byLoc.get(url);
    assert.ok(entry, url);
    assert.equal(entry.lastModified.toISOString(), `${insightTopicSitemapLastModified(topic.slug)}T00:00:00.000Z`);
    assert.equal(entry.images, undefined);
  }

  const { GET } = loadTs("app/llms.txt/route.ts");
  const llms = await (await GET()).text();
  assert.match(llms, /## Insight topics/);
  for (const topic of insightTopics) {
    assert.match(llms, new RegExp(insightTopicPath(topic.slug).replace(/\//g, "\\/")));
  }
  assert.match(llms, /Topic: https:\/\/collegiateagency\.com\/insights\/topics\/student-influencers/);

  const { GET: fullGet } = loadTs("app/llms-full.txt/route.ts");
  const full = await (await fullGet()).text();
  assert.match(full, /# Topic hubs/);
  for (const topic of insightTopics) {
    assert.match(full, new RegExp(`URL: https://collegiateagency\\.com${insightTopicPath(topic.slug).replace(/\//g, "\\/")}`));
  }
  assert.match(full, /Topic: https:\/\/collegiateagency\.com\/insights\/topics\/campus-events-and-activations/);
  const { RETIRED_INSIGHT_TOPIC_OWNERS } = loadTs("lib/insight-topics.ts");
  for (const slug of Object.keys(RETIRED_INSIGHT_TOPIC_OWNERS)) {
    const url = `https://collegiateagency.com/insights/topics/${slug}`;
    assert.equal(byLoc.has(url), false, url);
    assert.equal(llms.includes(`/insights/topics/${slug}`), false, slug);
    assert.equal(full.includes(`/insights/topics/${slug}`), false, slug);
  }
  assert.doesNotMatch(full, RESERVED_PHRASE);
  assert.doesNotMatch(llms, RESERVED_PHRASE);
});

test("topic hub JSON-LD is CollectionPage, ItemList, and BreadcrumbList", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { CollectionPageJsonLd, BreadcrumbJsonLd } = loadTs("components/seo/JsonLd.tsx");
  const { postsForInsightTopic, insightTopicPath, insightTopics } = loadTs("lib/insight-topics.ts");
  const { resolveDocumentTitle } = loadTs("lib/seo.ts");
  const topic = insightTopics.find((item) => item.slug === "student-influencers");
  const articles = postsForInsightTopic(topic.slug);
  const pathName = insightTopicPath(topic.slug);
  const html = renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      React.createElement(CollectionPageJsonLd, {
        name: resolveDocumentTitle(topic.title).text,
        description: topic.description,
        path: pathName,
        items: articles.map((post) => ({ name: post.title, path: `/insights/${post.slug}` })),
      }),
      React.createElement(BreadcrumbJsonLd, {
        items: [
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights" },
          { name: topic.breadcrumb, path: pathName },
        ],
      }),
    ),
  );
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1]),
  );
  const collection = blocks.find((block) => block["@type"] === "CollectionPage");
  const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
  assert.ok(collection);
  assert.equal(collection.mainEntity["@type"], "ItemList");
  assert.equal(collection.mainEntity.itemListElement.length, articles.length);
  assert.deepEqual(
    collection.mainEntity.itemListElement.map((item) => item.url),
    articles.map((post) => `https://collegiateagency.com/insights/${post.slug}`),
  );
  assert.equal(collection["@type"] === "FAQPage", false);
  assert.equal(html.includes("FAQPage"), false);
  assert.deepEqual(
    crumbs.itemListElement.map((item) => item.item),
    [
      "https://collegiateagency.com/",
      "https://collegiateagency.com/insights",
      "https://collegiateagency.com/insights/topics/student-influencers",
    ],
  );
});

test("insights index JSON-LD lists the posts the page renders", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { CollectionPageJsonLd, BreadcrumbJsonLd } = loadTs("components/seo/JsonLd.tsx");
  const { posts } = loadTs("lib/content.ts");
  const { INSIGHTS_DESCRIPTION, INSIGHTS_TITLE_LEAD, resolveDocumentTitle } = loadTs("lib/seo.ts");
  const html = renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      React.createElement(CollectionPageJsonLd, {
        name: resolveDocumentTitle(INSIGHTS_TITLE_LEAD).text,
        description: INSIGHTS_DESCRIPTION,
        path: "/insights",
        items: posts.map((post) => ({ name: post.title, path: `/insights/${post.slug}` })),
      }),
      React.createElement(BreadcrumbJsonLd, {
        items: [
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights" },
        ],
      }),
    ),
  );
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1]),
  );
  const collection = blocks.find((block) => block["@type"] === "CollectionPage");
  const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
  assert.equal(collection["@id"], "https://collegiateagency.com/insights#collection");
  assert.equal(collection.name, "Campus Marketing Insights for Brands | Collegiate Agency");
  assert.equal(collection.mainEntity["@type"], "ItemList");
  assert.equal(collection.mainEntity.itemListElement.length, posts.length);
  assert.ok(posts.length > 8);
  assert.deepEqual(
    collection.mainEntity.itemListElement.map((item) => item.url),
    posts.map((post) => `https://collegiateagency.com/insights/${post.slug}`),
  );
  assert.deepEqual(
    collection.mainEntity.itemListElement.map((item) => item.name),
    posts.map((post) => post.title),
  );
  assert.equal(html.includes("FAQPage"), false);
  assert.deepEqual(
    crumbs.itemListElement.map((item) => item.item),
    ["https://collegiateagency.com/", "https://collegiateagency.com/insights"],
  );
  const page = fs.readFileSync(path.join(__dirname, "../src/app/insights/page.tsx"), "utf8");
  assert.match(page, /items=\{posts\.map/);
  assert.equal(page.includes("why-welcome-week"), false);
});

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

test("each topic hub renders one FAQPage that matches the visible FAQ", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { insightTopics, insightTopicPath } = loadTs("lib/insight-topics.ts");
  const { insightTopicFaqs, insightTopicFaqTitle } = loadTs("lib/insight-topic-faqs.ts");
  const { faqAnswerPlainText } = loadTs("lib/article-faq.ts");
  const { faqPageStructuredData } = loadTs("lib/service-faqs.ts");
  const { resolveDocumentTitle, pageMetadata, TITLE_LIMIT } = loadTs("lib/seo.ts");
  const { CollectionPageJsonLd, BreadcrumbJsonLd } = loadTs("components/seo/JsonLd.tsx");
  const { FaqPageJsonLd, ServiceFaq } = loadTs("components/services/ServiceFaq.tsx");
  const { postsForInsightTopic } = loadTs("lib/insight-topics.ts");

  const expectedTitles = {
    "campus-events-and-activations": "Campus Activations for Brands | Collegiate Agency",
    "student-influencers": "Student Creator Guides for Brands | Collegiate Agency",
  };

  for (const topic of insightTopics) {
    const faqs = insightTopicFaqs(topic.slug);
    const pathName = insightTopicPath(topic.slug);
    const title = resolveDocumentTitle(topic.title).text;
    assert.equal(title, expectedTitles[topic.slug], topic.slug);
    assert.ok(title.length <= TITLE_LIMIT, title);
    assert.ok(title.endsWith("| Collegiate Agency"), title);
    const sentences = topic.intro.split(/(?<=[.!?])\s+/).filter(Boolean);
    assert.ok(sentences.length >= 2 && sentences.length <= 4, `${topic.slug} intro ${sentences.length}`);
    const meta = pageMetadata({ title: topic.title, description: topic.description, path: pathName });
    assert.equal(meta.openGraph.title.absolute, title);
    assert.equal(meta.openGraph.description, topic.description);
    assert.equal(meta.twitter.title.absolute, title);
    assert.equal(meta.twitter.description, topic.description);

    const articles = postsForInsightTopic(topic.slug);
    const html = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(CollectionPageJsonLd, {
          name: title,
          description: topic.description,
          path: pathName,
          items: articles.map((post) => ({ name: post.title, path: `/insights/${post.slug}` })),
        }),
        React.createElement(BreadcrumbJsonLd, {
          items: [
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
            { name: topic.breadcrumb, path: pathName },
          ],
        }),
        React.createElement(FaqPageJsonLd, { items: faqs, path: pathName }),
        React.createElement(ServiceFaq, { items: faqs }),
      ),
    );
    assert.equal((html.match(/"@type":"FAQPage"/g) || []).length, 1, topic.slug);
    assert.equal((html.match(/"@type":"CollectionPage"/g) || []).length, 1, topic.slug);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
      JSON.parse(match[1]),
    );
    const collection = blocks.find((block) => block["@type"] === "CollectionPage");
    const faq = blocks.find((block) => block["@type"] === "FAQPage");
    assert.equal(collection.name, title);
    assert.equal(collection.description, topic.description);
    assert.equal(faq["@id"], `https://collegiateagency.com${pathName}#faq`);
    assert.deepEqual(faq, faqPageStructuredData(faqs, pathName));
    const questions = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((match) => decode(match[1]));
    const answers = [...html.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((match) => decode(match[1]));
    assert.deepEqual(questions, faqs.map((item) => item.question));
    assert.equal(questions.length >= 4 && questions.length <= 5, true, topic.slug);
    faq.mainEntity.forEach((entity, index) => {
      assert.equal(entity.name, questions[index]);
      assert.equal(entity.acceptedAnswer.text, answers[index]);
      assert.equal(entity.acceptedAnswer.text, faqAnswerPlainText(faqs[index].answer));
    });
    assert.ok(insightTopicFaqTitle(topic.slug).length > 10, topic.slug);
  }

  const studentTopic = insightTopics.find((topic) => topic.slug === "student-influencers");
  const studentTitle = resolveDocumentTitle(studentTopic.title).text;
  assert.equal(studentTitle.includes("Campus Influencers"), false);
  assert.equal(studentTopic.ogTitle, "Student creator guides");
  assert.equal(
    studentTopic.intro,
    "These guides cover student creator programs that brands hire Collegiate Agency to run for college students. They explain finding creators who fit a school, briefing them, and tying their content to a campus moment.",
  );
  assert.doesNotMatch(studentTopic.intro, /college marketing agency/i);
  const eventsTopic = insightTopics.find((topic) => topic.slug === "campus-events-and-activations");
  assert.doesNotMatch(eventsTopic.intro, /college marketing agency/i);
  assert.doesNotMatch(eventsTopic.intro, /campus marketing agency/i);
  assert.doesNotMatch(studentTopic.description, /campus influencers/i);
  assert.doesNotMatch(studentTopic.description, /student influencer marketing/i);
  assert.doesNotMatch(studentTopic.intro, /campus influencers/i);
  assert.doesNotMatch(studentTopic.intro, /student influencer marketing/i);
  assert.equal(insightTopicFaqTitle("student-influencers"), "Questions brands ask about student creator programs.");
  const studentFaqs = insightTopicFaqs("student-influencers");
  assert.deepEqual(
    studentFaqs.map((item) => item.question),
    [
      "Which guide should a brand read first?",
      "How do I find educational creators for a brand campaign?",
      "How does a brand hire student creators through Collegiate Agency?",
      "How much does a student creator program cost?",
      "Where does Collegiate Agency run student creator programs?",
    ],
  );
  for (const topic of insightTopics) {
    for (const item of insightTopicFaqs(topic.slug)) {
      assert.doesNotMatch(item.question, /campus influencers/i, `${topic.slug}: ${item.question}`);
      assert.doesNotMatch(item.question, /student influencer marketing/i, `${topic.slug}: ${item.question}`);
    }
  }
  const firstAnswer = studentFaqs[0].answer;
  assert.deepEqual(
    [...firstAnswer.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((match) => [match[1], match[2]]),
    [
      ["campus influencers", "/insights/campus-influencers"],
      ["student influencer marketing", "/insights/student-influencer-marketing"],
      ["college marketing agency", "/insights/college-marketing-agency"],
    ],
  );
  assert.doesNotMatch(firstAnswer, /is the college marketing agency/);
  const educational = studentFaqs.find((item) => item.question === "How do I find educational creators for a brand campaign?");
  assert.ok(educational);
  assert.match(educational.answer, /campus creators/);
  assert.match(educational.answer, /\/insights\/student-influencer-marketing/);
  assert.match(educational.answer, /\/insights\/college-creator-marketing-agency/);
  const firstHtml = renderToStaticMarkup(React.createElement(ServiceFaq, { items: [studentFaqs[0]] }));
  assert.match(firstHtml, /<a[^>]*href="\/insights\/campus-influencers"[^>]*>campus influencers<\/a>/);
  assert.match(
    firstHtml,
    /<a[^>]*href="\/insights\/student-influencer-marketing"[^>]*>student influencer marketing<\/a>/,
  );
  const events = insightTopicFaqs("campus-events-and-activations").map((item) => `${item.question} ${item.answer}`).join(" ");
  assert.match(events, /campus activations/i);
  assert.match(events, /does not publish a fixed number of weeks/i);
  assert.doesNotMatch(events, /7 days/i);
});

test("retired topic hubs 301 to their owner articles and stay out of internal links", () => {
  const { RETIRED_INSIGHT_TOPIC_OWNERS } = loadTs("lib/insight-topics.ts");
  const { getPost } = loadTs("lib/content.ts");
  const config = fs.readFileSync(path.join(__dirname, "../next.config.mjs"), "utf8");

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  const owners = {
    "brand-ambassador-programs": "/insights/college-brand-ambassador-program",
    "product-sampling-and-placement": "/insights/on-campus-product-sampling",
    "campus-sponsorship": "/insights/college-event-sponsorship",
    "campus-marketing-strategy": "/insights/college-marketing-strategy",
  };
  assert.deepEqual(RETIRED_INSIGHT_TOPIC_OWNERS, owners);
  assert.equal(Object.keys(owners).includes("student-influencers"), false);

  for (const [slug, destination] of Object.entries(owners)) {
    assert.ok(getPost(destination.slice("/insights/".length)), destination);
    for (const source of [`/insights/topics/${slug}`, `/insights/topics/${slug}/`]) {
      assert.match(
        config,
        new RegExp(
          `source:\\s*"${escapeRegExp(source)}",\\s*destination:\\s*"${escapeRegExp(destination)}",\\s*permanent:\\s*true`,
        ),
        source,
      );
    }
  }

  function filesUnder(dir, suffix) {
    const found = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) found.push(...filesUnder(full, suffix));
      else if (entry.name.endsWith(suffix)) found.push(full);
    }
    return found;
  }

  const bodies = [
    ...filesUnder(path.join(__dirname, "../content/blog"), ".mdx"),
    ...filesUnder(path.join(__dirname, "../src"), ".tsx"),
    ...filesUnder(path.join(__dirname, "../src"), ".ts"),
  ];
  for (const file of bodies) {
    const text = fs.readFileSync(file, "utf8");
    for (const slug of Object.keys(owners)) {
      assert.equal(text.includes(`/insights/topics/${slug}`), false, `${file} ${slug}`);
    }
  }
});

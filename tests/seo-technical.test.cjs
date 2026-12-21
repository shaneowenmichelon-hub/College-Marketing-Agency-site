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

test("document titles stay within 60 characters and do not double the brand", () => {
  const { resolveDocumentTitle, HOME_TITLE_LEAD, TITLE_LIMIT } = loadTs("lib/seo.ts");
  const home = resolveDocumentTitle(HOME_TITLE_LEAD).text;
  assert.ok(home.length <= TITLE_LIMIT, home);
  assert.match(home, /^College Marketing Agency for Brands \| Collegiate Agency$/);
  assert.ok(home.startsWith("College Marketing Agency"), home);

  const pages = [
    "About the agency",
    "Contact the college marketing agency",
    "Campus Marketing Case Studies for Brands",
    "Campus Marketing Agency for Brands",
    "Campus Event Marketing for Brands",
    "College Brand Ambassador Agency",
    "Campus Marketing Insights for Brands",
    "Build a campus marketing campaign",
    "Become a campus ambassador",
    "Campus marketing pricing",
    "Greek life product placement",
    "Privacy Policy",
    "Page not found",
    "SOS Consultants Nola case study",
    "Celsius case study",
  ];
  for (const title of pages) {
    const text = resolveDocumentTitle(title).text;
    assert.ok(text.length <= TITLE_LIMIT, `${text} (${text.length})`);
    assert.equal(text.split("Collegiate Agency").length - 1, 1, text);
  }

  const doubled = resolveDocumentTitle(
    "SOS Consultants Nola Campus Ambassador Case Study | Collegiate Agency | Collegiate Agency",
  ).text;
  assert.ok(doubled.split("Collegiate Agency").length - 1 <= 1, doubled);
  assert.ok(!doubled.includes("· Collegiate Agency"), doubled);
});

test("homepage description names the category and stays within the snippet", () => {
  const { siteConfig } = loadTs("site.config.ts");
  const { HOME_DESCRIPTION, HOME_TITLE_LEAD, pageMetadata, resolveDocumentTitle } = loadTs("lib/seo.ts");
  assert.ok(siteConfig.description.length <= 160, siteConfig.description);
  assert.match(siteConfig.description, /^A college and campus marketing agency for campus events and brand ambassador programs/);
  assert.match(siteConfig.definition, /^Collegiate Agency is a college and campus marketing agency/);
  assert.ok(HOME_DESCRIPTION.length >= 140 && HOME_DESCRIPTION.length <= 158, `${HOME_DESCRIPTION.length}: ${HOME_DESCRIPTION}`);
  assert.match(HOME_DESCRIPTION, /college agency/i);
  assert.match(HOME_DESCRIPTION, /campus marketing/i);
  assert.match(HOME_DESCRIPTION, /brands hire/i);
  assert.match(HOME_DESCRIPTION, /2,000 student ambassadors/);
  assert.match(HOME_DESCRIPTION, /21 campuses/);
  assert.doesNotMatch(HOME_DESCRIPTION, /agency for students|intern/i);
  const homeTitle = resolveDocumentTitle(HOME_TITLE_LEAD).text;
  const meta = pageMetadata({ title: HOME_TITLE_LEAD, description: HOME_DESCRIPTION, path: "/" });
  assert.equal(meta.title.absolute, homeTitle);
  assert.equal(meta.description, HOME_DESCRIPTION);
  assert.equal(meta.openGraph.title.absolute, homeTitle);
  assert.equal(meta.openGraph.description, HOME_DESCRIPTION);
  assert.equal(meta.twitter.title.absolute, homeTitle);
  assert.equal(meta.twitter.description, HOME_DESCRIPTION);
  assert.equal(meta.alternates.canonical, "/");
  const page = fs.readFileSync(path.join(__dirname, "../src/app/page.tsx"), "utf8");
  assert.match(page, /description:\s*HOME_DESCRIPTION/);
  assert.equal(siteConfig.contact.email, "shane@zmmevents.com");
  assert.deepEqual(
    siteConfig.socials.map((social) => social.href),
    [
      "https://www.instagram.com/zmmevents",
      "https://www.instagram.com/nightschooltour",
      "https://www.zmm.events",
      "https://www.linkedin.com/company/collegiate-agency",
    ],
  );
});

test("insight snippets rewritten for click-through stay inside the limits", () => {
  const { posts } = loadTs("lib/content.ts");
  const { resolveDocumentTitle, TITLE_LIMIT, pageMetadata } = loadTs("lib/seo.ts");
  const slugs = [
    "campus-influencers",
    "college-marketing-agency",
    "campus-product-launch",
    "college-event-sponsorship",
    "college-experiential-marketing-agency",
    "campus-brand-activation-agency",
  ];
  for (const slug of slugs) {
    const post = posts.find((item) => item.slug === slug);
    assert.ok(post, slug);
    const titleLimit = slug === "campus-brand-activation-agency" ? 65 : TITLE_LIMIT;
    const title = resolveDocumentTitle(post.metaTitle, titleLimit).text;
    assert.ok(title.length <= titleLimit, `${title} (${title.length})`);
    if (slug === "campus-brand-activation-agency") {
      assert.equal(post.title, "Campus Activation Agency: On-Campus Brand Activation Checklist");
      assert.equal(post.metaTitle, "Campus Brand Activation Agency: Turnkey College Pop-Ups");
      assert.equal(title, post.metaTitle);
      assert.equal(
        post.metaDescription,
        "Hire a campus brand activation agency for permitted college pop-ups, sampling, and student ambassadors. Brands get published pricing and photo recaps.",
      );
      assert.equal(post.faq[1].question, "What does a campus activation agency do?");
    } else if (slug === "college-marketing-agency") {
      assert.equal(post.metaTitle, "College Marketing Agency: Compare Pricing & Services (2026)");
      assert.equal(title, post.metaTitle);
      assert.equal(
        post.metaDescription,
        "Compare a college marketing agency on published pricing, red flags, and a 30-day launch timeline. Brands hiring on campus can see services and costs.",
      );
    } else {
      assert.equal(title.split("Collegiate Agency").length - 1, 1, title);
    }
    assert.equal(post.metaTitle.includes("|"), false, post.metaTitle);
    assert.ok(
      post.metaDescription.length >= 140 && post.metaDescription.length <= 158,
      `${slug} description ${post.metaDescription.length}`,
    );
    assert.equal(post.metaDescription.includes("—"), false, slug);
    assert.doesNotMatch(`${post.metaTitle} ${post.metaDescription}`, /intern|agency for students/i, slug);
    assert.ok(
      title.toLowerCase().includes(post.primaryKeyword) ||
        post.metaDescription.toLowerCase().includes(post.primaryKeyword),
      `${slug} missing ${post.primaryKeyword}`,
    );
    const meta = pageMetadata({
      title: post.metaTitle,
      description: post.metaDescription,
      path: `/insights/${slug}`,
    });
    assert.equal(meta.title.absolute, title);
    assert.equal(meta.description, post.metaDescription);
    assert.equal(meta.openGraph.title.absolute, title);
    assert.equal(meta.openGraph.description, post.metaDescription);
    assert.equal(meta.twitter.title.absolute, title);
    assert.equal(meta.twitter.description, post.metaDescription);
    assert.equal(meta.alternates.canonical, `/insights/${slug}`);
  }
});

test("second CTR pass snippets name the brand buyer and move lastmod", () => {
  const { posts } = loadTs("lib/content.ts");
  const { resolveDocumentTitle, TITLE_LIMIT, pageMetadata, INSIGHTS_TITLE_LEAD, INSIGHTS_DESCRIPTION, EVENTS_TITLE_LEAD, EVENTS_DESCRIPTION } = loadTs("lib/seo.ts");
  const { WORK_TITLE, WORK_DESCRIPTION } = loadTs("lib/indexable-pages.ts");
  const expected = {
    "college-tour-marketing": "College Tour Marketing for Brands",
    "campus-field-marketing-agency": "Campus Field Marketing Agency",
    "on-campus-product-sampling": "On-Campus Product Sampling for Brands",
    "university-activations": "University Activations for Brands",
    "campus-product-sampling-ideas": "Campus Product Sampling Ideas for Brands",
    "college-festival-sponsorship": "College Festival Sponsorship for Brands",
    "college-brand-ambassador-program": "College Brand Ambassador Program",
    "student-housing-marketing-agency": "Student Housing Marketing Services for Lease-Up",
  };
  const faqBatchThree = new Set([
    "campus-product-sampling-ideas",
    "college-festival-sponsorship",
    "college-brand-ambassador-program",
  ]);
  const campusInfluencerAnchors = new Set([
    "college-festival-sponsorship",
    "college-brand-ambassador-program",
  ]);
  const buyerFaq = new Set([
    "college-tour-marketing",
    "campus-field-marketing-agency",
    "student-housing-marketing-agency",
  ]);
  const linkRevised = new Set(["campus-field-marketing-agency", "student-housing-marketing-agency"]);
  const faqRevised = new Set(["on-campus-product-sampling", "university-activations"]);
  const moneyPageLinks = new Set(["college-tour-marketing"]);
  const wave2 = new Set([
    "college-tour-marketing",
    "campus-field-marketing-agency",
    "student-housing-marketing-agency",
  ]);
  const samplingCluster = new Set([
    "on-campus-product-sampling",
    "university-activations",
    "campus-product-sampling-ideas",
  ]);
  for (const [slug, lead] of Object.entries(expected)) {
    const post = posts.find((item) => item.slug === slug);
    assert.ok(post, slug);
    assert.equal(post.metaTitle, lead);
    assert.equal(
      post.dateModified,
      slug === "college-brand-ambassador-program"
        ? "2026-12-17"
        : slug === "college-tour-marketing"
        ? "2026-12-20"
        : slug === "university-activations"
        ? "2026-12-17"
        : slug === "campus-product-sampling-ideas"
        ? "2026-12-20"
        : slug === "on-campus-product-sampling"
        ? "2026-12-19"
        : slug === "college-festival-sponsorship"
        ? "2026-12-19"
        : slug === "campus-field-marketing-agency"
        ? "2026-12-17"
        : slug === "student-housing-marketing-agency"
        ? "2026-12-21"
        : campusInfluencerAnchors.has(slug)
        ? "2026-11-22"
        : wave2.has(slug) || samplingCluster.has(slug)
        ? "2026-11-18"
        : moneyPageLinks.has(slug)
        ? "2026-11-17"
        : faqBatchThree.has(slug)
          ? "2026-11-13"
          : buyerFaq.has(slug)
            ? "2026-11-12"
            : faqRevised.has(slug)
              ? "2026-11-11"
              : linkRevised.has(slug)
                ? "2026-11-09"
                : "2026-11-06",
    );
    assert.equal(post.date === "2026-11-06", false, slug);
    const titleLimit = slug === "student-housing-marketing-agency" ? 65 : TITLE_LIMIT;
    const title = resolveDocumentTitle(post.metaTitle, titleLimit).text;
    assert.ok(title.length <= titleLimit, `${title} (${title.length})`);
    if (slug === "student-housing-marketing-agency") {
      assert.equal(title, post.metaTitle);
    } else {
      assert.equal(title.split("Collegiate Agency").length - 1, 1, title);
      assert.ok(title.endsWith("| Collegiate Agency"), title);
    }
    assert.equal(post.metaTitle.includes("|"), false, post.metaTitle);
    assert.ok(
      post.metaDescription.length >= 140 && post.metaDescription.length <= 158,
      `${slug} description ${post.metaDescription.length}`,
    );
    assert.equal(post.metaDescription.includes("\u2014"), false, slug);
    assert.doesNotMatch(`${post.metaTitle} ${post.metaDescription}`, /intern|agency for students/i, slug);
    assert.match(`${post.metaTitle} ${post.metaDescription}`, /brand/i, slug);
    assert.ok(
      title.toLowerCase().includes(post.primaryKeyword) ||
        post.metaDescription.toLowerCase().includes(post.primaryKeyword),
      `${slug} missing ${post.primaryKeyword}`,
    );
    if (slug === "student-housing-marketing-agency") {
      assert.equal(title, "Student Housing Marketing Services for Lease-Up");
      assert.equal(
        post.metaDescription,
        "Hire a student housing marketing agency for lease-up tabling, student ambassadors, and move-in events. Brands see pricing, timelines, and deliverables.",
      );
      assert.equal(post.faq[0].question, "What services does a student housing marketing company offer?");
    }
    const meta = pageMetadata({
      title: post.metaTitle,
      description: post.metaDescription,
      path: `/insights/${slug}`,
      titleLimit,
    });
    assert.equal(meta.title.absolute, title);
    assert.equal(meta.description, post.metaDescription);
    assert.equal(meta.openGraph.title.absolute, title);
    assert.equal(meta.openGraph.description, post.metaDescription);
    assert.equal(meta.twitter.title.absolute, title);
    assert.equal(meta.twitter.description, post.metaDescription);
  }

  const insightArticle = fs.readFileSync(path.join(__dirname, "../src/app/insights/[slug]/page.tsx"), "utf8");
  assert.match(insightArticle, /insightTitleLead\(slug, post\.metaTitle \?\? post\.title\)/);
  assert.match(insightArticle, /titleLimit: limit/);
  const { insightTitleLead } = loadTs("lib/seo.ts");
  const housingLead = insightTitleLead(
    "student-housing-marketing-agency",
    "Student Housing Marketing Services for Lease-Up",
  );
  assert.equal(housingLead.lead, "Student Housing Marketing Services for Lease-Up");
  assert.equal(
    resolveDocumentTitle(housingLead.lead, housingLead.limit).text,
    "Student Housing Marketing Services for Lease-Up",
  );

  const hubs = [
    [INSIGHTS_TITLE_LEAD, INSIGHTS_DESCRIPTION, "/insights", "Campus Marketing Insights for Brands | Collegiate Agency"],
    [EVENTS_TITLE_LEAD, EVENTS_DESCRIPTION, "/services/events", "Campus Event Marketing for Brands | Collegiate Agency"],
    [WORK_TITLE, WORK_DESCRIPTION, "/work", "Campus Marketing Case Studies for Brands | Collegiate Agency"],
  ];
  for (const [lead, description, path, rendered] of hubs) {
    const title = resolveDocumentTitle(lead).text;
    assert.equal(title, rendered);
    assert.ok(title.length <= TITLE_LIMIT, `${title} (${title.length})`);
    assert.equal(title.split("Collegiate Agency").length - 1, 1, title);
    assert.ok(description.length >= 140 && description.length <= 158, `${path} ${description.length}`);
    assert.equal(description.includes("\u2014"), false, path);
    assert.match(description, /brand/i);
    assert.doesNotMatch(description, /intern|agency for students/i);
    const meta = pageMetadata({ title: lead, description, path });
    assert.equal(meta.title.absolute, title);
    assert.equal(meta.openGraph.title.absolute, title);
    assert.equal(meta.twitter.title.absolute, title);
    assert.equal(meta.openGraph.description, description);
    assert.equal(meta.twitter.description, description);
  }

  const eventsPage = fs.readFileSync(path.join(__dirname, "../src/app/services/events/page.tsx"), "utf8");
  assert.match(eventsPage, /title: EVENTS_TITLE_LEAD/);
  assert.match(eventsPage, /description: EVENTS_DESCRIPTION/);
  const insightsPage = fs.readFileSync(path.join(__dirname, "../src/app/insights/page.tsx"), "utf8");
  assert.match(insightsPage, /title: INSIGHTS_TITLE_LEAD/);
  assert.match(insightsPage, /description: INSIGHTS_DESCRIPTION/);

  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  for (const slug of Object.keys(expected)) {
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      slug === "college-brand-ambassador-program"
        ? "2026-12-17T00:00:00.000Z"
        : slug === "college-tour-marketing"
        ? "2026-12-20T00:00:00.000Z"
        : slug === "university-activations"
        ? "2026-12-17T00:00:00.000Z"
        : slug === "campus-product-sampling-ideas"
        ? "2026-12-20T00:00:00.000Z"
        : slug === "on-campus-product-sampling"
        ? "2026-12-19T00:00:00.000Z"
        : slug === "college-festival-sponsorship"
        ? "2026-12-19T00:00:00.000Z"
        : slug === "campus-field-marketing-agency"
        ? "2026-12-17T00:00:00.000Z"
        : slug === "student-housing-marketing-agency"
        ? "2026-12-21T00:00:00.000Z"
        : campusInfluencerAnchors.has(slug)
        ? "2026-11-22T00:00:00.000Z"
        : wave2.has(slug) || samplingCluster.has(slug)
        ? "2026-11-18T00:00:00.000Z"
        : moneyPageLinks.has(slug)
        ? "2026-11-17T00:00:00.000Z"
        : faqBatchThree.has(slug)
        ? "2026-11-13T00:00:00.000Z"
        : buyerFaq.has(slug)
        ? "2026-11-12T00:00:00.000Z"
        : faqRevised.has(slug)
        ? "2026-11-11T00:00:00.000Z"
        : linkRevised.has(slug)
          ? "2026-11-09T00:00:00.000Z"
          : "2026-11-06T00:00:00.000Z",
      slug,
    );
  }
  const { STATIC_ROUTE_UPDATED } = loadTs("lib/route-updated.ts");
  const routeStamp = (route) => `${STATIC_ROUTE_UPDATED[route]}T00:00:00.000Z`;
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
  assert.equal(byLoc.get("https://collegiateagency.com/services/events").lastModified.toISOString(), routeStamp("/services/events"));
  assert.equal(byLoc.get("https://collegiateagency.com/work").lastModified.toISOString(), routeStamp("/work"));
  assert.equal(byLoc.get("https://collegiateagency.com").lastModified.toISOString(), routeStamp("/"));
  assert.equal(byLoc.get("https://collegiateagency.com/services").lastModified.toISOString(), routeStamp("/services"));
  assert.equal(
    byLoc.get("https://collegiateagency.com/services/brand-ambassadors").lastModified.toISOString(),
    routeStamp("/services/brand-ambassadors"),
  );
  assert.equal(byLoc.get("https://collegiateagency.com/contact").lastModified.toISOString(), routeStamp("/contact"));
  assert.equal(
    byLoc.get("https://collegiateagency.com/build-a-campaign").lastModified.toISOString(),
    routeStamp("/build-a-campaign"),
  );
});

test("page-one CTR snippets name the brand buyer and move lastmod", () => {
  const { posts, getCaseStudy } = loadTs("lib/content.ts");
  const {
    resolveDocumentTitle,
    TITLE_LIMIT,
    pageMetadata,
    ABOUT_TITLE_LEAD,
    ABOUT_DESCRIPTION,
    aboutStructuredData,
  } = loadTs("lib/seo.ts");
  const expected = {
    "college-tailgate-marketing-agency": {
      lead: "College Tailgate Marketing Agency",
      description:
        "Brands hire a college tailgate marketing agency for a game-day lot. Collegiate Agency can staff it: permit path, lot rules, a shift, and a recap.",
    },
    "campus-marketing-agency-rfp": {
      lead: "Campus Marketing Agency RFP for Brands",
      description:
        "Brands hire Collegiate Agency for events, brand ambassadors, and product placement. A campus marketing agency RFP compares access, staffing, and the pilot.",
    },
  };
  for (const [slug, spec] of Object.entries(expected)) {
    const post = posts.find((item) => item.slug === slug);
    assert.ok(post, slug);
    assert.equal(post.metaTitle, spec.lead);
    assert.equal(post.metaDescription, spec.description);
    assert.equal(
      post.dateModified,
      slug === "college-tailgate-marketing-agency"
        ? "2026-12-19"
        : slug === "campus-marketing-agency-rfp"
          ? "2026-12-20"
          : "2026-11-18",
    );
    assert.equal(post.date === "2026-11-10", false, slug);
    assert.equal(post.author, "Shane Michelon", slug);
    const title = resolveDocumentTitle(post.metaTitle).text;
    assert.ok(title.length <= TITLE_LIMIT, `${title} (${title.length})`);
    assert.equal(title.split("Collegiate Agency").length - 1, 1, title);
    assert.equal(post.metaTitle.includes("|"), false, post.metaTitle);
    assert.ok(title.endsWith("| Collegiate Agency"), title);
    assert.ok(
      post.metaDescription.length >= 140 && post.metaDescription.length <= 155,
      `${slug} description ${post.metaDescription.length}`,
    );
    assert.equal(post.metaDescription.includes("\u2014"), false, slug);
    assert.doesNotMatch(`${post.metaTitle} ${post.metaDescription}`, /intern|agency for students/i, slug);
    assert.match(`${post.metaTitle} ${post.metaDescription}`, /brand/i, slug);
    assert.ok(
      title.toLowerCase().includes(post.primaryKeyword) ||
        post.metaDescription.toLowerCase().includes(post.primaryKeyword),
      `${slug} missing ${post.primaryKeyword}`,
    );
    const meta = pageMetadata({
      title: post.metaTitle,
      description: post.metaDescription,
      path: `/insights/${slug}`,
    });
    assert.equal(meta.title.absolute, title);
    assert.equal(meta.description, post.metaDescription);
    assert.equal(meta.openGraph.title.absolute, title);
    assert.equal(meta.openGraph.description, post.metaDescription);
    assert.equal(meta.twitter.title.absolute, title);
    assert.equal(meta.twitter.description, post.metaDescription);
  }

  const aboutSchemaName = resolveDocumentTitle(ABOUT_TITLE_LEAD).text;
  assert.equal(aboutSchemaName, "The College Marketing Agency for Brands | Collegiate Agency");
  const aboutLead = "About Founder Shane Michelon";
  const aboutTitle = resolveDocumentTitle(aboutLead).text;
  assert.equal(aboutTitle, "About Founder Shane Michelon | Collegiate Agency");
  assert.equal(/college marketing agency/i.test(aboutTitle), false);
  assert.ok(aboutTitle.length <= TITLE_LIMIT, aboutTitle);
  assert.equal(aboutTitle.split("Collegiate Agency").length - 1, 1);
  assert.ok(ABOUT_DESCRIPTION.length >= 140 && ABOUT_DESCRIPTION.length <= 155, ABOUT_DESCRIPTION);
  assert.match(ABOUT_DESCRIPTION, /Shane Michelon/);
  assert.match(ABOUT_DESCRIPTION, /college marketing agency/);
  assert.match(ABOUT_DESCRIPTION, /brands hire/i);
  assert.match(ABOUT_DESCRIPTION, /college students/);
  assert.doesNotMatch(ABOUT_DESCRIPTION, /intern|agency for students/i);
  const aboutMeta = pageMetadata({
    title: aboutLead,
    description: ABOUT_DESCRIPTION,
    path: "/about",
  });
  assert.equal(aboutMeta.title.absolute, aboutTitle);
  assert.equal(aboutMeta.openGraph.title.absolute, aboutTitle);
  assert.equal(aboutMeta.twitter.title.absolute, aboutTitle);
  assert.equal(aboutMeta.openGraph.description, ABOUT_DESCRIPTION);
  assert.equal(aboutMeta.twitter.description, ABOUT_DESCRIPTION);
  const aboutSource = fs.readFileSync(path.join(__dirname, "../src/app/about/page.tsx"), "utf8");
  assert.match(aboutSource, /const ABOUT_DOCUMENT_TITLE = "About Founder Shane Michelon"/);
  assert.match(aboutSource, /title: ABOUT_DOCUMENT_TITLE/);
  const aboutPage = aboutStructuredData()["@graph"].find(
    (node) => Array.isArray(node["@type"]) && node["@type"].includes("AboutPage"),
  );
  assert.equal(aboutPage.name, aboutSchemaName);
  assert.equal(aboutPage.description, ABOUT_DESCRIPTION);
  assert.equal(aboutPage.about["@id"], "https://collegiateagency.com/#organization");

  const nutrl = getCaseStudy("nutrl-night-school-tour-product-placement");
  assert.equal(nutrl.date, "2026-08-02");
  assert.equal(nutrl.dateModified, "2026-11-10");
  assert.equal(nutrl.metaTitle, "NÜTRL Product Placement for Brands");
  assert.equal(
    nutrl.metaDescription,
    "Brands hire Collegiate Agency for product placement. NÜTRL was presenting sponsor of the Night School Tour: 425 cases and roughly 5M social insights.",
  );
  assert.equal(nutrl.headline, "How NÜTRL turned Night School Tour sponsorship into 425 cases and 5M social insights");
  const nutrlTitle = resolveDocumentTitle(nutrl.metaTitle).text;
  assert.equal(nutrlTitle, "NÜTRL Product Placement for Brands | Collegiate Agency");
  assert.ok(nutrlTitle.length <= TITLE_LIMIT, `${nutrlTitle} (${nutrlTitle.length})`);
  assert.equal(nutrlTitle.split("Collegiate Agency").length - 1, 1);
  assert.ok(nutrl.metaDescription.length >= 140 && nutrl.metaDescription.length <= 155, nutrl.metaDescription.length);
  assert.equal(nutrl.metaDescription.includes("\u2014"), false);
  assert.doesNotMatch(`${nutrl.metaTitle} ${nutrl.metaDescription}`, /intern|agency for students/i);
  assert.match(nutrl.metaDescription, /425 cases/);
  assert.match(nutrl.metaDescription, /5M social insights/);
  const nutrlMeta = pageMetadata({
    title: nutrl.metaTitle,
    description: nutrl.metaDescription,
    path: "/work/nutrl-night-school-tour-product-placement",
  });
  assert.equal(nutrlMeta.title.absolute, nutrlTitle);
  assert.equal(nutrlMeta.description, nutrl.metaDescription);
  assert.equal(nutrlMeta.openGraph.title.absolute, nutrlTitle);
  assert.equal(nutrlMeta.openGraph.description, nutrl.metaDescription);
  assert.equal(nutrlMeta.twitter.title.absolute, nutrlTitle);
  assert.equal(nutrlMeta.twitter.description, nutrl.metaDescription);

  const workPage = fs.readFileSync(path.join(__dirname, "../src/app/work/[slug]/page.tsx"), "utf8");
  assert.match(workPage, /title: c\.metaTitle \?\? `\$\{c\.brand\} case study`/);
  assert.match(workPage, /caseStudyDescription\(c\)/);
  const sos = getCaseStudy("sos-consultants-nola-campus-leasing-ambassadors");
  assert.equal(sos.date, "2026-08-03");
  assert.equal(sos.dateModified, "2026-11-18");
  assert.equal(sos.metaTitle, undefined);

  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  for (const slug of Object.keys(expected)) {
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      slug === "college-tailgate-marketing-agency"
        ? "2026-12-19T00:00:00.000Z"
        : slug === "campus-marketing-agency-rfp"
          ? "2026-12-20T00:00:00.000Z"
          : "2026-11-18T00:00:00.000Z",
      slug,
    );
  }
  const { STATIC_ROUTE_UPDATED } = loadTs("lib/route-updated.ts");
  assert.equal(byLoc.get("https://collegiateagency.com/about").lastModified.toISOString(), `${STATIC_ROUTE_UPDATED["/about"]}T00:00:00.000Z`);
  assert.equal(
    byLoc.get("https://collegiateagency.com/work/nutrl-night-school-tour-product-placement").lastModified.toISOString(),
    "2026-11-10T00:00:00.000Z",
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/work/sos-consultants-nola-campus-leasing-ambassadors").lastModified.toISOString(),
    "2026-11-18T00:00:00.000Z",
  );
  const { STATIC_ROUTE_UPDATED: routeUpdated } = loadTs("lib/route-updated.ts");
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
  assert.equal(byLoc.get("https://collegiateagency.com").lastModified.toISOString(), `${routeUpdated["/"]}T00:00:00.000Z`);
  assert.equal(byLoc.get("https://collegiateagency.com/services").lastModified.toISOString(), `${routeUpdated["/services"]}T00:00:00.000Z`);
  assert.equal(byLoc.get("https://collegiateagency.com/services/events").lastModified.toISOString(), `${routeUpdated["/services/events"]}T00:00:00.000Z`);
  assert.equal(byLoc.get("https://collegiateagency.com/work").lastModified.toISOString(), `${routeUpdated["/work"]}T00:00:00.000Z`);
});

test("organization JSON-LD is one node with a real address, logo, and website", () => {
  const { organizationStructuredData, serviceStructuredData, serviceBreadcrumbItems } = loadTs("lib/seo.ts");
  const graph = organizationStructuredData();
  assert.equal(graph.length, 2);
  const org = graph[0];
  const website = graph[1];
  assert.deepEqual(org["@type"], ["Organization", "ProfessionalService"]);
  assert.equal(org["@id"], "https://collegiateagency.com/#organization");
  assert.equal(website["@type"], "WebSite");
  assert.equal(website.publisher["@id"], org["@id"]);
  assert.equal(org.address["@type"], "PostalAddress");
  assert.equal(org.address.streetAddress, "66 W Broadway, Suite 201");
  assert.equal(org.address.postalCode, "10007");
  assert.equal(org.address.addressLocality, "New York");
  assert.equal(org.address.addressRegion, "NY");
  assert.equal(org.address.addressCountry, "US");
  assert.deepEqual(org.numberOfEmployees, { "@type": "QuantitativeValue", value: 6 });
  assert.equal(org.telephone, undefined);
  assert.equal(org.email, "shane@zmmevents.com");
  assert.equal(org.logo.url, "https://collegiateagency.com/logo.png");
  assert.equal(org.logo.width, 512);
  assert.equal(org.logo.height, 512);
  assert.deepEqual(org.sameAs, [
    "https://www.instagram.com/zmmevents",
    "https://www.instagram.com/nightschooltour",
    "https://www.zmm.events",
    "https://www.linkedin.com/company/collegiate-agency",
    "https://clutch.co/profile/collegiate-agency",
    "https://www.sortlist.com/agency/collegiate-agency",
    "https://issuu.com/collegiateagency",
    "https://campusmarketingnotes.substack.com",
    "https://campusmarketingplaybook.wordpress.com",
    "https://campusmarketingnotesforbrands.blogspot.com",
    "https://www.tumblr.com/campusnotesforbrands",
    "https://selectedfirms.co/agency/collegiate-agency",
    "https://agencylisted.com/agencies/collegiate-agency",
  ]);
  assert.equal(org.foundingDate, "2026");
  const serialized = JSON.stringify(graph);
  assert.equal(serialized.includes("streetAddress"), true);
  assert.equal(serialized.includes("telephone"), false);
  assert.equal(serialized.includes("minValue"), false);
  assert.equal(serialized.includes("maxValue"), false);
  assert.equal(serialized.includes("Brand partnerships"), false);

  const events = serviceStructuredData("events");
  const ambassadors = serviceStructuredData("brand-ambassadors");
  assert.equal(events.url, "https://collegiateagency.com/services/events");
  assert.equal(ambassadors.url, "https://collegiateagency.com/services/brand-ambassadors");
  assert.equal(events.provider["@id"], org["@id"]);
  assert.equal(
    serviceStructuredData("product-placement").url,
    "https://collegiateagency.com/services/product-placement",
  );
  assert.equal(serviceStructuredData("product-placement").offers, undefined);
  assert.equal(serviceStructuredData("brand-ambassadors").offers, undefined);
  assert.equal(serviceStructuredData("events").offers, undefined);

  const crumbs = serviceBreadcrumbItems("events", "Events");
  assert.deepEqual(crumbs.map((item) => item.name), ["Home", "Services", "Events"]);
});

test("sitemap uses real dates and omits samples and duplicate insight URLs", () => {
  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const { posts, caseStudies, getPost } = loadTs("lib/content.ts");
  const urls = sitemap();
  const byLoc = new Map(urls.map((entry) => [entry.url, entry]));

  assert.equal(urls.some((entry) => entry.lastModified.toISOString().startsWith("2026-01-01")), false);
  assert.equal(byLoc.has("https://collegiateagency.com/work/celsius-campus-sampling"), false);
  assert.equal(byLoc.has("https://collegiateagency.com/insights/sos-consultants-nola-campus-leasing-ambassadors"), false);
  assert.equal(byLoc.has("https://collegiateagency.com/insights/nutrl-night-school-tour-product-placement"), false);
  assert.equal(byLoc.has("https://collegiateagency.com/work/sos-consultants-nola-campus-leasing-ambassadors"), true);
  assert.equal(byLoc.has("https://collegiateagency.com/work/nutrl-night-school-tour-product-placement"), true);

  const article = byLoc.get("https://collegiateagency.com/insights/college-marketing-agency");
  assert.equal(article.lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/campus-influencers").lastModified.toISOString(),
    "2026-12-17T00:00:00.000Z",
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/college-event-sponsorship").lastModified.toISOString(),
    "2026-12-16T00:00:00.000Z",
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/campus-product-launch").lastModified.toISOString(),
    "2026-12-18T00:00:00.000Z",
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/college-experiential-marketing-agency").lastModified.toISOString(),
    "2026-12-13T00:00:00.000Z",
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/campus-brand-activation-agency").lastModified.toISOString(),
    "2026-12-21T00:00:00.000Z",
  );
  const { STATIC_ROUTE_UPDATED: homeUpdated } = loadTs("lib/route-updated.ts");
  assert.equal(byLoc.get("https://collegiateagency.com").lastModified.toISOString(), `${homeUpdated["/"]}T00:00:00.000Z`);
  assert.equal(
    byLoc.get("https://collegiateagency.com/work/sos-consultants-nola-campus-leasing-ambassadors").lastModified.toISOString(),
    "2026-11-18T00:00:00.000Z",
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/work/nutrl-night-school-tour-product-placement").lastModified.toISOString(),
    "2026-11-10T00:00:00.000Z",
  );

  const stamps = new Set(urls.map((entry) => entry.lastModified.toISOString()));
  assert.ok(stamps.size > 1, "lastmod should vary by URL");

  assert.equal(getPost("sos-consultants-nola-campus-leasing-ambassadors"), undefined);
  assert.equal(getPost("nutrl-night-school-tour-product-placement"), undefined);
  assert.equal(posts.some((post) => post.slug === "why-welcome-week-is-the-highest-leverage-moment-on-campus"), true);
  assert.equal(caseStudies.some((study) => study.slug === "celsius-campus-sampling" && study.sample === true), true);
});

test("llms.txt points at real service pages and defines the agency", async () => {
  const { GET } = loadTs("app/llms.txt/route.ts");
  const response = await GET();
  const body = await response.text();
  assert.match(body, /^> Collegiate Agency is a college and campus marketing agency for campus events and brand ambassador programs\./m);
  assert.match(body, /\]\(https:\/\/collegiateagency\.com\/services\/events\)/);
  assert.match(body, /\]\(https:\/\/collegiateagency\.com\/services\/brand-ambassadors\)/);
  assert.equal(body.includes("/services#events"), false);
  assert.equal(body.includes("/services#brand-ambassadors"), false);
  assert.match(body, /shane@zmmevents\.com/);
  assert.equal(body.includes("/insights/sos-consultants-nola-campus-leasing-ambassadors"), false);
  assert.match(body, /\/work\/sos-consultants-nola-campus-leasing-ambassadors/);
});

test("llms-full.txt is generated from the article bodies", async () => {
  const { GET } = loadTs("app/llms-full.txt/route.ts");
  const response = await GET();
  assert.equal(response.headers.get("content-type"), "text/plain; charset=utf-8");
  const body = await response.text();
  assert.match(body, /^# Collegiate Agency — full insight library/m);
  assert.match(body, /URL: https:\/\/collegiateagency\.com\/insights\/college-experiential-marketing-agency/);
  assert.match(body, /A college experiential marketing agency is the partner you hire/);
  assert.match(body, /Q: /);
  assert.ok(body.length > 40000, `llms-full.txt is too short: ${body.length}`);
  assert.equal(body.includes("/insights/sos-consultants-nola-campus-leasing-ambassadors"), false);
});

test("service FAQs are quotable, sourced, and match FAQPage JSON-LD", () => {
  const { servicePageSeo, faqPageStructuredData } = loadTs("lib/service-faqs.ts");
  const { getCaseStudy, getPost } = loadTs("lib/content.ts");
  const { pricing, getStat } = loadTs("site.config.ts");
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { ServiceFaq, FaqPageJsonLd } = loadTs("components/services/ServiceFaq.tsx");

  const pages = {
    "brand-ambassadors": servicePageSeo("brand-ambassadors"),
    events: servicePageSeo("events"),
    "product-placement": servicePageSeo("product-placement"),
  };

  for (const [slug, seo] of Object.entries(pages)) {
    assert.ok(seo.faqs.length >= 5 && seo.faqs.length <= 7, slug);
    const data = faqPageStructuredData(seo.faqs, `/services/${slug}`);
    const parsed = JSON.parse(JSON.stringify(data));
    assert.equal(parsed["@context"], "https://schema.org");
    assert.equal(parsed["@type"], "FAQPage");
    assert.equal(parsed.url, `https://collegiateagency.com/services/${slug}`);
    assert.equal(parsed.mainEntity.length, seo.faqs.length);
    seo.faqs.forEach((item, index) => {
      assert.match(item.answer, /Collegiate Agency/);
      const count = item.answer.split(/(?<=[.!?])\s+/).filter(Boolean).length;
      assert.ok(count >= 1 && count <= 3, `${item.question} (${count})`);
      assert.equal(parsed.mainEntity[index].name, item.question);
      assert.equal(parsed.mainEntity[index].acceptedAnswer.text, item.answer);
      assert.equal(parsed.mainEntity[index]["@type"], "Question");
      assert.doesNotMatch(item.answer, /Celsius|11x|ROAS|guarantee|testimonial|\$175|5M|100K|1,200/i);
    });

    const html = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(FaqPageJsonLd, { items: seo.faqs, path: `/services/${slug}` }),
        React.createElement(ServiceFaq, { items: seo.faqs }),
      ),
    );
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /<h3[^>]*>/);
    for (const item of seo.faqs) {
      assert.ok(html.includes(item.question), item.question);
      assert.ok(html.includes(item.answer), item.answer.slice(0, 48));
    }
  }

  const ambassadors = pages["brand-ambassadors"];
  assert.deepEqual(
    ambassadors.faqs.map((item) => item.question),
    [
      "What does a college brand ambassador agency run for brands?",
      "How does a brand ambassador agency choose campuses and student reps?",
      "How does Collegiate Agency train campus brand ambassadors?",
      "How does Collegiate Agency report ambassador program results?",
      "How much does a college ambassador program cost?",
      "How long does it take to launch a campus ambassador program?",
    ],
  );
  const events = pages.events;
  const ambassadorText = ambassadors.faqs.map((item) => item.answer).join(" ");
  const eventText = events.faqs.map((item) => item.answer).join(" ");
  assert.match(ambassadorText, /custom quote based on campuses and scope/i);
  assert.ok(ambassadorText.includes("2 dedicated social posts"));
  assert.ok(ambassadorText.includes(getStat("campuses")));
  assert.ok(ambassadorText.includes("within one business day"));
  const money = (text) => text.match(/\$\d{1,3}(?:,\d{3})*/g);
  assert.deepEqual(money(ambassadorText), ["$1,000", "$150,000"]);

  const eventAmounts = pricing.events.range.match(/\$\d{1,3}(?:,\d{3})*/g);
  for (const amount of money(eventText) ?? []) {
    assert.ok(eventAmounts.includes(amount), amount);
  }
  assert.ok(eventText.includes("results recap"));
  assert.ok(eventText.includes("Welcome Week"));
  assert.ok(eventText.includes(getStat("campuses")));
  assert.ok(eventText.includes("within one business day"));
  assert.ok(eventText.includes("does not publish a fixed number of weeks"));

  function hrefs(reading) {
    return reading.blocks.flatMap((block) => block.parts.filter((part) => part.href).map((part) => part.href));
  }
  function plain(reading) {
    return reading.blocks.map((block) => block.parts.map((part) => part.text).join("")).join("\n");
  }

  const ambassadorHrefs = hrefs(ambassadors.reading);
  assert.deepEqual(ambassadorHrefs, [
    "/work/sos-consultants-nola-campus-leasing-ambassadors",
    "/insights/college-brand-ambassador-program",
    "/insights/college-brand-ambassadors",
    "/pricing",
    "/build-a-campaign",
    "/contact",
    "/services/product-placement",
  ]);
  const eventHrefs = hrefs(events.reading);
  assert.deepEqual(eventHrefs, [
    "/work/nutrl-night-school-tour-product-placement",
    "/insights/university-activations",
    "/insights/college-event-sponsorship",
    "/insights/campus-brand-activation-agency",
    "/pricing",
    "/build-a-campaign",
    "/contact",
    "/services/product-placement",
  ]);

  for (const href of [...ambassadorHrefs, ...eventHrefs]) {
    if (href.startsWith("/insights/")) {
      assert.ok(getPost(href.slice("/insights/".length)), href);
    }
    if (href.startsWith("/work/")) {
      const study = getCaseStudy(href.slice("/work/".length));
      assert.ok(study && study.sample !== true, href);
      assert.ok(plain(href.includes("sos") ? ambassadors.reading : events.reading).includes(study.approach));
    }
  }

  const servicePage = fs.readFileSync(path.join(__dirname, "../src/components/services/ServicePage.tsx"), "utf8");
  assert.match(servicePage, /<ServiceJsonLd slug=\{slug\} \/>/);
  assert.match(servicePage, /<BreadcrumbJsonLd /);
  assert.match(servicePage, /<FaqPageJsonLd items=\{pageSeo\.faqs\}/);
  assert.match(servicePage, /<ServiceFaq items=\{pageSeo\.faqs\} \/>/);

  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  const { STATIC_ROUTE_UPDATED: serviceUpdated } = loadTs("lib/route-updated.ts");
  assert.equal(
    byLoc.get("https://collegiateagency.com/services/events").lastModified.toISOString(),
    `${serviceUpdated["/services/events"]}T00:00:00.000Z`,
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/services/brand-ambassadors").lastModified.toISOString(),
    `${serviceUpdated["/services/brand-ambassadors"]}T00:00:00.000Z`,
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/contact").lastModified.toISOString(),
    `${serviceUpdated["/contact"]}T00:00:00.000Z`,
  );
});

test("services metadata is brand-only and unsourced sampling stats are absent", async () => {
  const { servicesHub } = loadTs("site.config.ts");
  const { pageMetadata, TITLE_LIMIT } = loadTs("lib/seo.ts");
  const { caseStudies } = loadTs("lib/content.ts");
  const { GET } = loadTs("app/llms.txt/route.ts");
  const meta = pageMetadata({
    title: servicesHub.documentTitle,
    description: servicesHub.description,
    path: "/services",
  });
  const title = meta.title.absolute;
  assert.equal(title, "Campus Marketing Agency for Brands | Collegiate Agency");
  assert.match(servicesHub.description, /campus marketing agency/i);
  assert.match(servicesHub.description, /brands hire/i);
  assert.match(servicesHub.heroTitle, /campus marketing agency/i);
  assert.match(servicesHub.intro, /campus marketing agency/i);
  assert.ok(title.length <= TITLE_LIMIT, `${title} (${title.length})`);
  assert.equal(title.split("Collegiate Agency").length - 1, 1);
  assert.equal(meta.description, servicesHub.description);
  assert.equal(meta.openGraph.title.absolute, title);
  assert.equal(meta.openGraph.description, servicesHub.description);
  assert.equal(meta.twitter.title.absolute, title);
  assert.equal(meta.twitter.description, servicesHub.description);
  assert.equal(/student/i.test(servicesHub.description), false);
  assert.equal(/student/i.test(servicesHub.heroTitle), false);
  assert.equal(/for students|pick your side|two sides/i.test(servicesHub.intro), false);

  const page = fs.readFileSync(path.join(__dirname, "../src/app/services/page.tsx"), "utf8");
  assert.match(page, /servicesHub\.documentTitle/);
  assert.match(page, /servicesHub\.description/);
  assert.match(page, /servicesHub\.heroTitle/);
  assert.match(page, /<WebPageJsonLd /);
  assert.match(page, /id="for-students"/);
  assert.equal(page.includes("For brands and for students"), false);
  assert.equal(page.includes("One team. Two sides"), false);
  assert.equal(page.includes("AudienceTabs"), false);

  const celsius = caseStudies.find((study) => study.slug === "celsius-campus-sampling");
  assert.equal(celsius.sample, true);
  assert.equal(celsius.stat, undefined);
  assert.equal(celsius.statLabel, undefined);
  assert.deepEqual(celsius.metrics, []);
  const serialized = JSON.stringify(caseStudies);
  assert.equal(serialized.includes("45K"), false);
  assert.equal(serialized.includes("cans sampled"), false);
  assert.equal(serialized.includes("120+"), false);
  assert.equal(serialized.includes("opt-in rate"), false);
  assert.equal(serialized.includes("trial-to-repeat"), false);

  const llms = await (await GET()).text();
  assert.equal(llms.includes("45K"), false);
  assert.equal(llms.includes("cans sampled"), false);

  const { default: sitemap } = loadTs("lib/sitemap.ts");
  const services = sitemap().find((entry) => entry.url === "https://collegiateagency.com/services");
  const { STATIC_ROUTE_UPDATED: servicesUpdated } = loadTs("lib/route-updated.ts");
  assert.equal(services.lastModified.toISOString(), `${servicesUpdated["/services"]}T00:00:00.000Z`);
});

test("case-study insight URLs permanently redirect to /work", () => {
  const config = fs.readFileSync(path.join(__dirname, "../next.config.mjs"), "utf8");
  assert.match(config, /\/insights\/sos-consultants-nola-campus-leasing-ambassadors/);
  assert.match(config, /\/work\/sos-consultants-nola-campus-leasing-ambassadors/);
  assert.match(config, /\/insights\/nutrl-night-school-tour-product-placement/);
  assert.match(config, /statusCode: 301/);
});

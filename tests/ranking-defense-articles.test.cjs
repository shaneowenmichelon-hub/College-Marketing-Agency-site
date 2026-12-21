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

function plain(html) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

function sentenceCount(text) {
  let   normalized = text.replace(/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd)\./gi, (match) =>
    match.replaceAll(".", ""),
  );
  normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
  return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
}

function words(text) {
  return text.split(/\s+/).filter(Boolean);
}

const expected = {
  "hbcu-marketing-agency": {
    title: "HBCU marketing agency: How Brands Reach HBCU Students",
    metaDescription:
      "How brands advertise to HBCU students: name the campus, staff the date, and measure the campaign with samples, sign-ups, or codes. Send a brief.",
    anchor: "college marketing agency",
    caseStudy: "/work/night-school-tour-fall-2026-nutrl-beatbox",
  },
  "greek-life-marketing-agency": {
    title: "Greek Life Marketing Agency: A Hiring Guide for Brands",
    metaDescription:
      "Hire a Greek life marketing agency by chapter or council, the recruitment calendar, alcohol rules, and questions that show a real plan.",
    anchor: "campus marketing agency",
    caseStudy: "/work/nutrl-night-school-tour-product-placement",
  },
};

test("slipped mid-tier articles stay answer-first and point at the guide and a case study", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  for (const [slug, spec] of Object.entries(expected)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.equal(post.dateModified, "2026-12-17", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);

    const paragraphs = post.body.filter((block) => block.type === "p");
    const opening = words(plain(paragraphs[0].html));
    assert.ok(opening.length > 0 && opening.length <= 40, `${slug} opening has ${opening.length} words`);
    assert.ok(sentenceCount(plain(paragraphs[0].html)) <= 3, `${slug} opening sentences`);

    let run = 0;
    for (const block of post.body) {
      if (block.type === "h2") {
        run = 0;
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const count = sentenceCount(plain(block.html));
      assert.ok(count <= 3, `${slug} paragraph has ${count} sentences: ${plain(block.html).slice(0, 80)}`);
      assert.ok(run <= 4, `${slug} has ${run} paragraphs without a heading`);
    }

    const early = post.body.slice(
      0,
      post.body.findIndex((block) => block.type === "h2"),
    );
    const earlyHtml = early.filter((block) => block.type === "p").map((block) => block.html).join("\n");
    assert.match(earlyHtml, new RegExp(`<a href="/insights/college-marketing-agency">${spec.anchor}</a>`), slug);

    const body = post.body.filter((block) => block.type === "p").map((block) => block.html).join("\n");
    assert.match(body, new RegExp(`href="${spec.caseStudy}"`), slug);
    assert.equal(body.includes("$2,500"), false, slug);
    assert.equal(body.includes("Tulane"), false, slug);
  }
});

test("college brand ambassador program owns the query family", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const post = getPost("college-brand-ambassador-program");
  assert.equal(post.title, "How to Build a College Brand Ambassador Program That Delivers");
  assert.equal(post.metaTitle, "College Brand Ambassador Program");
  assert.equal(
    post.metaDescription,
    "Build a college brand ambassador program brands hire for: clear roles, recruiting, training, proof of work, pay, and reporting they can trust.",
  );
  assert.equal(post.date, "2026-08-24");
  assert.equal(post.dateModified, "2026-12-17");

  const paragraphs = post.body.filter((block) => block.type === "p");
  const opening = plain(paragraphs[0].html);
  assert.ok(words(opening).length <= 40, `opening has ${words(opening).length} words`);
  assert.match(opening, /college brand ambassador program/);
  assert.match(opening, /college ambassador programs/);
  assert.match(plain(paragraphs[1].html), /former brand ambassador programs hub/);

  let run = 0;
  for (const block of post.body) {
    if (block.type === "h2" || block.type === "h3") {
      run = 0;
      continue;
    }
    if (block.type !== "p") continue;
    run += 1;
    const count = sentenceCount(plain(block.html));
    assert.ok(count <= 3, `paragraph has ${count} sentences: ${plain(block.html).slice(0, 90)}`);
    assert.ok(run <= 4, `run of ${run} paragraphs`);
  }

  const h2s = post.body.filter((block) => block.type === "h2").map((block) => block.text);
  assert.ok(h2s.includes("When to hire a brand ambassador program agency"));

  const body = paragraphs.map((block) => block.html).join("\n");
  assert.match(body, /<a href="\/insights\/college-marketing-agency">campus marketing agency<\/a>/);
  assert.match(body, /<a href="\/services\/brand-ambassadors">brand ambassador recruiting and roster management<\/a>/);
  assert.match(body, /<a href="\/work\/nutrl-night-school-tour-product-placement">/);
  assert.match(body, /350 cases/);
  assert.match(body, /75 cases/);
  assert.match(body, /roughly 5 million social insights/);
  assert.match(body, /custom quote based on campuses and scope/);
  assert.equal(body.includes("$2,500"), false);

  const questions = post.faq.map((item) => item.question);
  assert.equal(questions.length, 7);
  assert.ok(questions.includes("What does a brand ambassador program agency do?"));
  assert.ok(questions.includes("What are college ambassador programs for brands?"));
  assert.ok(questions.includes("What are paid college ambassador programs?"));

  function anchors(slug) {
    return getPost(slug)
      .body.filter((block) => block.type === "p")
      .flatMap((block) => [...block.html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)])
      .filter((match) => match[1] === "/insights/college-brand-ambassador-program")
      .map((match) => match[2]);
  }
  assert.deepEqual(anchors("college-brand-ambassadors"), [
    "college ambassador programs",
    "ambassador programs for college students",
  ]);
  assert.deepEqual(anchors("student-ambassador-marketing"), ["college brand ambassador program"]);
  assert.equal(getPost("college-brand-ambassadors").dateModified, "2026-12-21");
  assert.equal(getPost("student-ambassador-marketing").dateModified, "2026-12-20");
});

test("field marketing yields the head term and the how-to guide answers its queries", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));

  const field = getPost("campus-field-marketing-agency");
  assert.equal(field.title, "Campus Field Marketing Agency: A Pilot Buying Guide");
  assert.equal(field.metaTitle, "Campus Field Marketing Agency");
  assert.equal(
    field.metaDescription,
    "Brands hire a campus field marketing agency for a defined pilot: local coverage, inventory records, comparable reporting, and a rule for expansion.",
  );
  assert.equal(field.date, "2026-10-15");
  assert.equal(field.dateModified, "2026-12-17");

  const fieldParagraphs = field.body.filter((block) => block.type === "p");
  const fieldOpening = plain(fieldParagraphs[0].html);
  assert.ok(words(fieldOpening).length <= 40, `field opening has ${words(fieldOpening).length} words`);
  assert.match(fieldOpening, /campus field marketing agency/);

  let run = 0;
  for (const block of field.body) {
    if (block.type === "h2" || block.type === "h3") {
      run = 0;
      continue;
    }
    if (block.type !== "p") continue;
    run += 1;
    const count = sentenceCount(plain(block.html));
    assert.ok(count <= 3, `field paragraph has ${count} sentences: ${plain(block.html).slice(0, 90)}`);
    assert.ok(run <= 4, `field run of ${run} paragraphs`);
  }

  const fieldEarly = field.body.slice(0, field.body.findIndex((block) => block.type === "h2"));
  const introParagraphs = [];
  for (const block of fieldEarly) {
    if (block.type === "h2" || block.type === "h3") break;
    if (block.type === "p") introParagraphs.push(block);
  }
  assert.ok(introParagraphs.length <= 3, `field intro body paragraphs ${introParagraphs.length}`);
  assert.ok(fieldEarly.some((block) => block.type === "h3" && block.text === "When the brief is bigger than a field pilot"));
  const fieldEarlyHtml = fieldEarly.filter((block) => block.type === "p").map((block) => block.html).join("\n");
  assert.match(fieldEarlyHtml, /<a href="\/insights\/college-marketing-agency">campus marketing agency<\/a>/);
  const fieldBody = fieldParagraphs.map((block) => block.html).join("\n");
  const moneyLinks = [...fieldBody.matchAll(/<a href="\/insights\/college-marketing-agency">([^<]+)<\/a>/g)];
  assert.equal(moneyLinks.length, 2);
  assert.deepEqual(moneyLinks.map((match) => match[1]).sort(), ["campus marketing agency", "college ad agency"]);
  assert.equal(fieldBody.includes('href="/services">campus marketing agency'), false);
  assert.match(fieldBody, /<a href="\/work\/beatbox-austin-takeover-camp-on-west">BeatBox Austin takeover at CAMP on West<\/a>/);
  assert.match(fieldBody, /CAMP on West's POS recorded 246 BeatBox items sold that night: 233 all-flavors units and 13 BeatBox cocktails/);
  assert.match(fieldBody, /campus marketing specialists/);
  const fieldQuestions = field.faq.map((item) => item.question);
  assert.equal(fieldQuestions.length, 5);
  assert.ok(fieldQuestions.includes("Where can brands hire reliable campus marketing specialists?"));
  assert.ok(fieldQuestions.includes("What does a campus field marketing agency do?"));

  const guide = getPost("how-to-market-to-college-students");
  assert.equal(guide.title, "How to Market to College Students Without Wasting Budget");
  assert.equal(guide.metaTitle, "How to Market to College Students");
  assert.equal(
    guide.metaDescription,
    "Where college students actually pay attention, which channels earn trust, how to time campaigns to the academic calendar, and how to prove it worked.",
  );
  assert.equal(guide.date, "2026-09-01");
  assert.equal(guide.dateModified, "2026-12-17");

  const guideParagraphs = guide.body.filter((block) => block.type === "p");
  const guideOpening = plain(guideParagraphs[0].html);
  assert.ok(words(guideOpening).length <= 40, `guide opening has ${words(guideOpening).length} words`);
  assert.match(guideOpening, /how to market to college students/i);
  assert.match(guideOpening, /marketing to college students/i);

  run = 0;
  for (const block of guide.body) {
    if (block.type === "h2" || block.type === "h3") {
      run = 0;
      continue;
    }
    if (block.type !== "p") continue;
    run += 1;
    const count = sentenceCount(plain(block.html));
    assert.ok(count <= 3, `guide paragraph has ${count} sentences: ${plain(block.html).slice(0, 90)}`);
    assert.ok(run <= 4, `guide run of ${run} paragraphs`);
  }

  const headings = guide.body.filter((block) => block.type === "h2" || block.type === "h3").map((block) => block.text);
  assert.ok(headings.includes("How to advertise to college students"));
  const guideBody = guideParagraphs.map((block) => block.html).join("\n");
  const agencyLinks = [...guideBody.matchAll(/<a href="\/insights\/college-marketing-agency">([^<]+)<\/a>/g)];
  assert.deepEqual(agencyLinks.map((match) => match[1]), ["college marketing agency"]);
  assert.match(guideBody, /<a href="\/insights\/college-marketing-campaigns">college advertising campaigns<\/a>/);
  assert.match(guideBody, /<a href="\/work\/polymarket-night-school-promo-codes">Polymarket Night School promo codes<\/a>/);
  assert.match(guideBody, /Through Oct 8, 2026, the five codes delivered 449 new Polymarket accounts/);
  assert.match(guideBody, /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/);
  const guideQuestions = guide.faq.map((item) => item.question);
  assert.equal(guideQuestions.length, 4);
  assert.ok(guideQuestions.includes("How do you market to college students?"));
  assert.ok(guideQuestions.includes("How do you advertise to college students?"));
});

test("December 18 ranking defense consolidates the head term and fixes paragraph structure", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));
  const { insightTopicSitemapLastModified } = load(resolveSrc(path.join(__dirname, "../src/lib/insight-topics")));
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  function links(html) {
    return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: match[2],
    }));
  }

  function assertStructure(post) {
    let run = 1 + (post.shortAnswer ? 1 : 0);
    assert.ok(sentenceCount(post.excerpt) <= 3, `${post.slug} excerpt`);
    if (post.shortAnswer) assert.ok(sentenceCount(post.shortAnswer) <= 3, `${post.slug} short answer`);
    const paragraphs = post.body.filter((block) => block.type === "p");
    assert.ok(words(plain(paragraphs[0].html)).length <= 40, `${post.slug} opening words`);
    assert.ok(sentenceCount(plain(paragraphs[0].html)) <= 3, `${post.slug} opening sentences`);
    let bodyWords = 0;
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      bodyWords += words(text).length;
      assert.ok(sentenceCount(text) <= 3, `${post.slug} has ${sentenceCount(text)} sentences: ${text.slice(0, 90)}`);
      assert.ok(run <= 4, `${post.slug} run of ${run}`);
    }
    assert.ok(bodyWords < 2500, `${post.slug} ${bodyWords} words`);
    const early = [];
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") break;
      if (block.type === "p") early.push(block.html);
    }
    assert.ok(early.length <= (post.shortAnswer ? 2 : 3), `${post.slug} intro paragraphs ${early.length}`);
    return { paragraphs, early, bodyWords };
  }

  const creator = getPost("college-creator-marketing-agency");
  assert.equal(creator.title, "College Creator Marketing Agency: A Hiring Guide for Brands");
  assert.equal(creator.metaTitle, "College Creator Marketing Agency");
  assert.equal(
    creator.metaDescription,
    "Hire a college creator marketing agency for named schools, a brief, and a disclosure. Follower count is not the contract.",
  );
  assert.equal(creator.date, "2026-11-09");
  assert.equal(creator.dateModified, "2026-12-18");
  assert.equal(creator.faq.length, 5);
  const creatorStructure = assertStructure(creator);
  assert.match(plain(creatorStructure.paragraphs[0].html), /college creator marketing agency/);
  const creatorEarlyLinks = links(creatorStructure.early.join("\n")).filter(
    (link) => link.href === "/insights/college-marketing-agency",
  );
  assert.deepEqual(creatorEarlyLinks, [{ href: "/insights/college-marketing-agency", anchor: "college marketing agency" }]);
  const creatorBody = creatorStructure.paragraphs.map((block) => block.html).join("\n");
  assert.deepEqual(
    links(creatorBody).filter((link) => link.href === "/insights/college-marketing-agency"),
    [{ href: "/insights/college-marketing-agency", anchor: "college marketing agency" }],
  );
  assert.equal(creatorBody.includes("student marketing agency"), false);
  assert.match(
    creatorBody,
    /<a href="\/work\/nutrl-night-school-tour-product-placement">NÜTRL Night School Tour product placement<\/a>/,
  );
  assert.match(creatorBody, /350 venue case buys/);
  assert.match(creatorBody, /75 additional cases through local organization partners/);
  assert.match(creatorBody, /425 total cases moved/);
  assert.match(creatorBody, /roughly 5M social insights/);
  assert.match(creatorBody, /estimated \$175,000 in paid media value/);
  assert.equal(creatorBody.includes("$50,000"), false);
  assert.equal(/\$50[kK]/.test(creatorBody), false);
  assert.equal(creatorBody.includes("$35"), false);
  assert.match(creatorBody, /custom quote based on campuses and scope/);
  assert.match(creatorBody, /2 dedicated social posts/);
  assert.match(creatorBody, /\$1,000 to \$150,000/);
  assert.equal(/calendly|calendar\.com/i.test(creatorBody), false);
  assert.ok(creator.faq.some((item) => item.question === "How do brands hire campus creators for a product campaign?"));
  assert.ok(
    creator.body.some(
      (block) => block.type === "h3" && block.text === "How do brands hire campus creators for a product campaign?",
    ),
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/college-creator-marketing-agency").lastModified.toISOString(),
    "2026-12-18T00:00:00.000Z",
  );
  assert.equal(insightTopicSitemapLastModified("student-influencers"), "2026-12-18");

  const launch = getPost("campus-product-launch");
  assert.equal(launch.title, "Campus Product Launch: A Practical Field Plan");
  assert.equal(launch.metaTitle, "Campus Product Launch Plan for Brands");
  assert.equal(
    launch.metaDescription,
    "A field plan for a campus product launch brands can run: choose the schools, line up sampling and events, and set what a campus launch recap must prove.",
  );
  assert.equal(launch.date, "2026-08-18");
  assert.equal(launch.dateModified, "2026-12-18");
  assert.equal(launch.primaryKeyword, "campus product launch");
  assert.deepEqual(launch.secondaryKeywords, [
    "campus brand rollout",
    "product launch ideas for college students",
    "college brand ambassadors",
    "on-campus product sampling",
    "university activations",
  ]);
  assert.equal(launch.secondaryKeywords.includes("campus marketing agency"), false);
  assert.equal(launch.faq.length, 6);
  const launchStructure = assertStructure(launch);
  const launchOpening = plain(launchStructure.paragraphs[0].html);
  assert.match(launchOpening, /campus product launch/);
  assert.match(launchOpening, /campus brand rollout/);
  const launchEarlyLinks = links(launchStructure.early.join("\n")).filter(
    (link) => link.href === "/insights/college-marketing-agency",
  );
  assert.deepEqual(launchEarlyLinks, [{ href: "/insights/college-marketing-agency", anchor: "campus marketing agency" }]);
  const launchBody = launchStructure.paragraphs.map((block) => block.html).join("\n");
  assert.deepEqual(
    links(launchBody).filter((link) => link.href === "/insights/college-marketing-agency"),
    [{ href: "/insights/college-marketing-agency", anchor: "campus marketing agency" }],
  );
  assert.match(
    launchBody,
    /<a href="\/work\/polymarket-night-school-promo-codes">Polymarket Night School promo codes<\/a>/,
  );
  assert.match(launchBody, /Through Oct 8, 2026, the five codes delivered 449 new Polymarket accounts/);
  assert.match(launchBody, /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/);
  assert.equal(launchBody.includes("$402"), false);
  assert.equal(launchBody.includes("$21.6"), false);
  assert.equal(/calendly|calendar\.com/i.test(launchBody), false);
  assert.match(launch.faq.map((item) => `${item.question} ${item.answer}`).join(" "), /custom quote based on campuses and scope/i);
  assert.match(launch.faq.map((item) => item.answer).join(" "), /\$1,000 to \$150,000/);
  assert.ok(launch.faq.some((item) => item.question === "What are the best product launch ideas for college students?"));
  assert.ok(
    launch.body.some(
      (block) => block.type === "h3" && block.text === "What are the best product launch ideas for college students?",
    ),
  );
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/campus-product-launch").lastModified.toISOString(),
    "2026-12-18T00:00:00.000Z",
  );
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
});

test("street-team and on-campus activation links consolidate outside the review windows", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { insightTopicSitemapLastModified } = load(resolveSrc(path.join(__dirname, "../src/lib/insight-topics")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));

  function readableSentences(text) {
    let normalized = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1");
    normalized = normalized.replace(/https?:\/\/\S+/gi, "");
    normalized = normalized.replace(
      /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd|Co|a\.m|p\.m)\./gi,
      (match) => match.replaceAll(".", ""),
    );
    normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
    return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
  }

  function bodyLinks(post) {
    return post.body
      .filter((block) => block.type === "p" || block.type === "ul" || block.type === "ol")
      .flatMap((block) => {
        const html = block.html || (block.items || []).join("\n");
        return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
          href: match[1],
          anchor: match[2],
        }));
      });
  }

  const specs = {
    "spring-semester-campus-marketing": {
      title: "Spring Semester Campus Marketing: A January 2027 Hiring Guide",
      metaTitle: "Spring Semester Campus Marketing",
      metaDescription:
        "Plan spring semester campus marketing for a January 2027 return. Brands staff each school by start date and set the indoor hour and the count in December.",
      date: "2026-11-15",
      links: [
        ["/insights/college-street-team-marketing", "college street teams"],
        ["/insights/college-marketing-agency", "college marketing agency"],
        ["/work/night-school-tour-fall-2026-nutrl-beatbox", "Fall 2026 Night School Tour"],
      ],
      facts: [/13 shows from Aug 17 to Oct 10, 2026/, /12 campus markets in 10 states/],
    },
    "campus-event-staffing-agency": {
      title: "Campus Event Staffing Agency: Hiring Guide",
      metaTitle: "Campus Event Staffing Agency: Hiring Guide",
      metaDescription:
        "Hire campus event staff with clear roles, shift coverage, training, backup terms, and timekeeping checks before you approve a vendor.",
      date: "2026-09-11",
      links: [
        ["/insights/college-street-team-marketing", "college street teams"],
        ["/insights/college-marketing-agency", "campus marketing agency"],
        ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West"],
      ],
      facts: [/246 BeatBox items sold that night/, /233 all-flavors units and 13 BeatBox cocktails/],
    },
    "campus-activation-ideas": {
      title: "Campus Activation Ideas That Students Actually Join",
      metaTitle: "Campus Activation Ideas for Brands",
      metaDescription:
        "Fresh campus activation ideas for brands — formats that draw students in, how to tie them to real campus moments, staffing, and capturing proof.",
      date: "2026-09-03",
      links: [
        ["/insights/college-street-team-marketing", "campus street teams"],
        ["/insights/campus-brand-activation-agency", "on-campus activation"],
        ["/insights/college-marketing-agency", "college marketing agency"],
        ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West"],
      ],
      facts: [
        /On Friday, Oct 23, 2026, during the University of Mississippi vs\. UT Austin weekend/,
        /246 BeatBox items sold that night: 233 all-flavors units and 13 BeatBox cocktails/,
      ],
    },
  };

  for (const [slug, spec] of Object.entries(specs)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaTitle, spec.metaTitle, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.equal(post.date, spec.date, slug);
    assert.equal(post.dateModified, "2026-12-18", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);
    assert.ok(readableSentences(post.excerpt) <= 3, `${slug} excerpt`);

    let run = 1;
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      const count = readableSentences(text);
      assert.ok(count <= 3, `${slug} has ${count} sentences: ${text.slice(0, 90)}`);
      assert.ok(run <= 4, `${slug} run of ${run}: ${text.slice(0, 80)}`);
    }

    const links = bodyLinks(post);
    for (const [href, anchor] of spec.links) {
      const hits = links.filter((link) => link.href === href && link.anchor === anchor);
      assert.equal(hits.length, 1, `${slug} ${anchor}`);
    }
    const body = post.body
      .filter((block) => block.type === "p")
      .map((block) => plain(block.html))
      .join("\n");
    for (const fact of spec.facts) assert.match(body, fact, slug);
  }

  const street = getPost("college-street-team-marketing");
  assert.equal(street.dateModified, "2026-12-13");
  assert.match(
    street.body.map((block) => block.html || "").join("\n"),
    /<a href="\/insights\/campus-event-staffing-agency">campus event staffing agency guide<\/a>/,
  );
  const activation = getPost("campus-brand-activation-agency");
  assert.equal(activation.dateModified, "2026-12-17");
  assert.equal(activation.title, "Campus Activation Agency: On-Campus Brand Activation Checklist");

  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
  for (const slug of Object.keys(specs)) {
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      "2026-12-18T00:00:00.000Z",
      slug,
    );
  }
  assert.equal(insightTopicSitemapLastModified("campus-events-and-activations"), "2026-12-20");
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/topics/campus-events-and-activations").lastModified.toISOString(),
    "2026-12-20T00:00:00.000Z",
  );
});

test("December 19 ranking-drop articles consolidate money-page anchors and fix paragraph structure", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  function links(html) {
    return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: match[2],
    }));
  }

  function readableSentences(text) {
    let normalized = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1");
    normalized = normalized.replace(/https?:\/\/\S+/gi, "");
    normalized = normalized.replace(
      /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd|Co|a\.m|p\.m)\./gi,
      (match) => match.replaceAll(".", ""),
    );
    normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
    return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
  }

  function bodyLinks(post) {
    return post.body
      .filter((block) => block.type === "p" || block.type === "ul" || block.type === "ol")
      .flatMap((block) => {
        const html = block.html || (block.items || []).join("\n");
        return links(html);
      });
  }

  const specs = {
    "switching-campus-marketing-agencies": {
      title: "Switching Campus Marketing Agencies: Handover Guide",
      metaTitle: "Switching Campus Marketing Agencies: Handover Guide",
      metaDescription:
        "Switch campus marketing agencies with a clear handover for student teams, permissions, inventory, content rights, and reporting.",
      date: "2026-09-14",
      links: [
        ["/insights/college-marketing-agency", "student marketing agency"],
        ["/insights/college-marketing-agency", "collegiate marketing"],
        ["/work/night-school-tour-fall-2026-nutrl-beatbox", "Fall 2026 Night School Tour"],
      ],
      facts: [/13 shows from Aug 17 to Oct 10, 2026/, /12 campus markets in 10 states/],
    },
    "on-campus-product-sampling": {
      title: "On-Campus Product Sampling: A Practical Guide",
      metaTitle: "On-Campus Product Sampling for Brands",
      metaDescription:
        "Campus product sampling for brands that hire Collegiate Agency to market to college students. Staff the handoff, set the follow-up, and judge the first test.",
      date: "2026-07-31",
      links: [
        ["/insights/college-marketing-agency", "student marketing agency"],
        ["/insights/campus-brand-activation-agency", "on-campus activation"],
        ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West"],
      ],
      facts: [/246 BeatBox items sold that night/, /233 all-flavors units and 13 BeatBox cocktails/],
    },
    "gen-z-marketing": {
      title: "Gen Z Marketing: A Practical Campus Playbook",
      metaTitle: "Gen Z Marketing Campus Playbook",
      metaDescription:
        "Build a practical Gen Z marketing plan for college campuses with events, ambassadors, influencers, sampling, and a clear launch checklist.",
      date: "2026-08-10",
      links: [
        ["/insights/college-marketing-agency", "college branding agency"],
        ["/insights/college-marketing-agency", "collegiate marketing"],
        ["/work/polymarket-night-school-promo-codes", "Polymarket Night School promo codes"],
      ],
      facts: [
        /449 new Polymarket accounts/,
        /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/,
      ],
    },
  };

  for (const [slug, spec] of Object.entries(specs)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaTitle, spec.metaTitle, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.equal(post.date, spec.date, slug);
    assert.equal(post.dateModified, "2026-12-19", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);
    assert.ok(readableSentences(post.excerpt) <= 3, `${slug} excerpt`);
    if (post.shortAnswer) assert.ok(readableSentences(post.shortAnswer) <= 3, `${slug} short answer`);

    let run = 1 + (post.shortAnswer ? 1 : 0);
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      const count = readableSentences(text);
      assert.ok(count <= 3, `${slug} has ${count} sentences: ${text.slice(0, 90)}`);
      assert.ok(run <= 4, `${slug} run of ${run}: ${text.slice(0, 80)}`);
    }

    const found = bodyLinks(post);
    for (const [href, anchor] of spec.links) {
      const hits = found.filter((link) => link.href === href && link.anchor === anchor);
      assert.equal(hits.length, 1, `${slug} ${anchor}`);
    }
    const moneyHits = found.filter((link) => link.href === "/insights/college-marketing-agency");
    assert.equal(moneyHits.length, slug === "on-campus-product-sampling" ? 1 : 2, `${slug} money-page links`);
    const body = post.body
      .filter((block) => block.type === "p")
      .map((block) => plain(block.html))
      .join("\n");
    for (const fact of spec.facts) assert.match(body, fact, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      "2026-12-19T00:00:00.000Z",
      slug,
    );
  }

  const switching = getPost("switching-campus-marketing-agencies");
  assert.equal(switching.faq.length, 5);
  assert.ok(
    switching.faq.some((item) =>
      /manage agency agreements for university/i.test(item.question) && /agency transition process/i.test(item.question),
    ),
  );
  assert.equal(getPost("college-marketing-agency").dateModified, "2026-12-16");
  assert.equal(getPost("campus-brand-activation-agency").dateModified, "2026-12-17");
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
});

test("December 19 5 PM ranking-drop articles reinforce campus advertising, recruiting, and influencers", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));
  const { insightTopicSitemapLastModified } = load(resolveSrc(path.join(__dirname, "../src/lib/insight-topics")));
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  function links(html) {
    return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: match[2],
    }));
  }

  function readableSentences(text) {
    let normalized = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1");
    normalized = normalized.replace(/https?:\/\/\S+/gi, "");
    normalized = normalized.replace(
      /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd|Co|a\.m|p\.m)\./gi,
      (match) => match.replaceAll(".", ""),
    );
    normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
    return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
  }

  function bodyLinks(post) {
    return post.body
      .filter((block) => block.type === "p" || block.type === "ul" || block.type === "ol")
      .flatMap((block) => {
        const html = block.html || (block.items || []).join("\n");
        return links(html);
      });
  }

  const specs = {
    "finals-week-marketing": {
      title: "Finals Week Marketing: What Brands Should Run, and Skip",
      metaTitle: "Finals Week Marketing for Brands",
      metaDescription:
        "Plan finals week marketing around the exam clock. A campus in exams is a bad place for a loud sample and a fair place for a quiet offer. Send a brief.",
      date: "2026-11-12",
      links: [
        ["/insights/college-campus-advertising", "college campus advertising"],
        ["/insights/campus-recruiting-marketing", "Campus recruitment advertising"],
        ["/insights/college-marketing-agency", "campus marketing agency"],
        ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West"],
      ],
      facts: [/246 BeatBox items sold that night/, /233 all-flavors units and 13 BeatBox cocktails/],
    },
    "college-marketing-for-fashion-brands": {
      title: "College Marketing for Fashion Brands: Drops, Pop-Ups, and Codes",
      metaTitle: "College Marketing for Fashion Brands",
      metaDescription:
        "College marketing for fashion brands needs a sized drop, a tracked code or QR, and separate lines for the hour, the chapter, and the posts. Send a brief.",
      date: "2026-11-25",
      links: [
        ["/services", "campus marketing services"],
        ["/insights/college-marketing-agency", "college marketing agency"],
        ["/insights/campus-recruiting-marketing", "college recruitment advertising"],
        ["/insights/college-campus-advertising", "campus advertising formats"],
        ["/work/polymarket-night-school-promo-codes", "Polymarket Night School promo codes"],
      ],
      facts: [
        /449 new Polymarket accounts/,
        /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/,
      ],
    },
    "gen-z-experiential-marketing": {
      title: "Gen Z Experiential Marketing: A Campus Playbook for Brands",
      metaTitle: "Gen Z Experiential Marketing on Campus",
      metaDescription:
        "Plan Gen Z experiential marketing on campus — pick the right moments, design the experience, staff it, capture content, and measure what actually happened.",
      date: "2026-08-22",
      links: [
        ["/insights/campus-influencers", "campus influencer"],
        ["/services", "campus marketing services"],
        ["/insights/college-marketing-agency", "campus marketing agency"],
        ["/insights/college-campus-advertising", "on-campus advertising"],
        ["/work/night-school-tour-fall-2026-nutrl-beatbox", "Fall 2026 Night School Tour"],
      ],
      facts: [/13 shows from Aug 17 to Oct 10, 2026/, /12 campus markets in 10 states/, /3,232,103 views/],
    },
  };

  for (const [slug, spec] of Object.entries(specs)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaTitle, spec.metaTitle, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.equal(post.date, spec.date, slug);
    assert.equal(post.dateModified, "2026-12-19", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);
    assert.ok(readableSentences(post.excerpt) <= 3, `${slug} excerpt`);
    if (post.shortAnswer) assert.ok(readableSentences(post.shortAnswer) <= 3, `${slug} short answer`);

    let run = 1 + (post.shortAnswer ? 1 : 0);
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      const count = readableSentences(text);
      assert.ok(count <= 3, `${slug} has ${count} sentences: ${text.slice(0, 90)}`);
      assert.ok(run <= 4, `${slug} run of ${run}: ${text.slice(0, 80)}`);
    }

    const found = bodyLinks(post);
    for (const [href, anchor] of spec.links) {
      const hits = found.filter((link) => link.href === href && link.anchor === anchor);
      assert.equal(hits.length, 1, `${slug} ${anchor}`);
    }
    const body = post.body
      .filter((block) => block.type === "p")
      .map((block) => plain(block.html))
      .join("\n");
    for (const fact of spec.facts) assert.match(body, fact, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      "2026-12-19T00:00:00.000Z",
      slug,
    );
  }

  const fashion = bodyLinks(getPost("college-marketing-for-fashion-brands"));
  assert.equal(
    fashion.some((link) => link.href === "/services" && /campus marketing agency/i.test(link.anchor)),
    false,
  );
  const experiential = bodyLinks(getPost("gen-z-experiential-marketing"));
  assert.equal(
    experiential.some((link) => link.href === "/services" && /campus influencers?/i.test(link.anchor)),
    false,
  );
  assert.equal(getPost("campus-recruiting-marketing").dateModified, "2026-12-09");
  assert.equal(getPost("college-campus-advertising").dateModified, "2026-12-13");
  assert.equal(getPost("campus-influencers").dateModified, "2026-12-17");
  assert.equal(getPost("college-marketing-agency").dateModified, "2026-12-16");
  assert.equal(insightTopicSitemapLastModified("campus-events-and-activations"), "2026-12-20");
  assert.equal(
    byLoc.get("https://collegiateagency.com/insights/topics/campus-events-and-activations").lastModified.toISOString(),
    "2026-12-20T00:00:00.000Z",
  );
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
});

test("December 20 ranking-drop articles defend agency, campaign, ambassador, and specialist queries", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));
  const { insightTopicSitemapLastModified } = load(resolveSrc(path.join(__dirname, "../src/lib/insight-topics")));
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  function links(html) {
    return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: match[2],
    }));
  }

  function readableSentences(text) {
    let normalized = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1");
    normalized = normalized.replace(/https?:\/\/\S+/gi, "");
    normalized = normalized.replace(
      /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd|Co|a\.m|p\.m)\./gi,
      (match) => match.replaceAll(".", ""),
    );
    normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
    return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
  }

  function bodyLinks(post) {
    return post.body
      .filter((block) => block.type === "p" || block.type === "ul" || block.type === "ol")
      .flatMap((block) => {
        const html = block.html || (block.items || []).join("\n");
        return links(html);
      });
  }

  const specs = {
    "college-marketing-for-fitness-brands": {
      title: "College Marketing for Fitness Brands: Rec Centers, Run Clubs, and Claims",
      metaTitle: "College Marketing for Fitness Brands",
      metaDescription:
        "College marketing for fitness brands needs a rec-center yes, an approved claim, and separate lines for the hour, the class, and the posts. Send a brief.",
      date: "2026-11-27",
      links: [
        ["/insights/college-marketing-agency", "campus marketing agency"],
        ["/insights/college-marketing-agency", "college advertising agency"],
        ["/insights/college-marketing-campaigns", "college advertising campaign management"],
        ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West"],
      ],
      facts: [/246 BeatBox items sold that night/, /233 all-flavors units and 13 BeatBox cocktails/],
    },
    "student-ambassador-marketing": {
      title: "Student Ambassador Marketing: Turn Reps Into Real Reach",
      metaTitle: "Student Ambassador Marketing Guide",
      metaDescription:
        "How student ambassador marketing works — recruiting the right students, giving them a real role, keeping them active, and measuring campus impact.",
      date: "2026-09-05",
      links: [
        ["/insights/college-marketing-agency", "college marketing company"],
        ["/insights/college-marketing-campaigns", "college advertising campaign management"],
        ["/insights/campus-field-marketing-agency", "campus marketing specialists"],
        ["/insights/college-brand-ambassador-program", "college brand ambassador program"],
        ["/work/polymarket-night-school-promo-codes", "Polymarket Night School promo codes"],
      ],
      facts: [
        /449 new Polymarket accounts/,
        /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/,
      ],
    },
    "college-marketing-for-beauty-brands": {
      title: "College Marketing for Beauty Brands: A Hiring Guide",
      metaTitle: "College Marketing for Beauty Brands",
      metaDescription:
        "College marketing for beauty brands needs shade rules, single-use samples, a disclosure, and a retailer code. Brands hire Collegiate Agency on campus.",
      date: "2026-11-16",
      links: [
        ["/insights/college-marketing-agency", "college ad agency"],
        ["/insights/college-brand-ambassador-program", "college brand ambassador programs"],
        ["/insights/college-marketing-campaigns", "college advertising campaign management"],
        ["/work/nutrl-night-school-tour-product-placement", "NÜTRL Night School Tour product placement"],
      ],
      facts: [
        /350 venue case buys/,
        /75 additional cases through local organization partners/,
        /roughly 5M social insights/,
        /estimated \$175,000 in paid media value/,
      ],
    },
  };

  for (const [slug, spec] of Object.entries(specs)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaTitle, spec.metaTitle, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.equal(post.date, spec.date, slug);
    assert.equal(post.dateModified, "2026-12-20", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);
    assert.ok(readableSentences(post.excerpt) <= 3, `${slug} excerpt`);

    let run = 1;
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type === "figure" && block.caption) {
        run += 1;
        assert.ok(run <= 4, `${slug} caption run of ${run}`);
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      const count = readableSentences(text);
      assert.ok(count <= 3, `${slug} has ${count} sentences: ${text.slice(0, 90)}`);
      assert.ok(run <= 4, `${slug} run of ${run}: ${text.slice(0, 80)}`);
    }

    const found = bodyLinks(post);
    for (const [href, anchor] of spec.links) {
      const hits = found.filter((link) => link.href === href && link.anchor === anchor);
      assert.equal(hits.length, 1, `${slug} ${anchor}`);
    }
    const body = post.body
      .filter((block) => block.type === "p")
      .map((block) => plain(block.html))
      .join("\n");
    for (const fact of spec.facts) assert.match(body, fact, slug);
    assert.equal(body.includes("$50,000"), false, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      "2026-12-20T00:00:00.000Z",
      slug,
    );
  }

  const fitness = bodyLinks(getPost("college-marketing-for-fitness-brands"));
  assert.equal(
    fitness.some((link) => link.href === "/services" && /campus marketing agency/i.test(link.anchor)),
    false,
  );
  assert.equal(getPost("college-marketing-agency").dateModified, "2026-12-16");
  assert.equal(getPost("college-marketing-campaigns").dateModified, "2026-12-13");
  assert.equal(getPost("college-brand-ambassador-program").dateModified, "2026-12-17");
  assert.equal(getPost("campus-field-marketing-agency").dateModified, "2026-12-17");
  assert.equal(insightTopicSitemapLastModified("campus-events-and-activations"), "2026-12-20");
  assert.equal(insightTopicSitemapLastModified("student-influencers"), "2026-12-18");
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
});

test("December 20 evening ranking-drop articles defend activation, influencer, and agency queries", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));
  const { insightTopicSitemapLastModified } = load(resolveSrc(path.join(__dirname, "../src/lib/insight-topics")));
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  function links(html) {
    return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: match[2],
    }));
  }

  function readableSentences(text) {
    let normalized = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1");
    normalized = normalized.replace(/https?:\/\/\S+/gi, "");
    normalized = normalized.replace(
      /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd|Co|a\.m|p\.m)\./gi,
      (match) => match.replaceAll(".", ""),
    );
    normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
    return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
  }

  function bodyLinks(post) {
    return post.body
      .filter((block) => block.type === "p" || block.type === "ul" || block.type === "ol" || block.type === "table")
      .flatMap((block) => {
        const html =
          block.html ||
          (block.items || []).join("\n") ||
          [...(block.columns || []), ...(block.rows || []).flat()].join(" ");
        return links(html);
      });
  }

  const specs = {
    "campus-marketing-agency-rfp": {
      title: "Campus Marketing Agency RFP: A Practical Buyer Checklist",
      metaTitle: "Campus Marketing Agency RFP for Brands",
      metaDescription:
        "Brands hire Collegiate Agency for events, brand ambassadors, and product placement. A campus marketing agency RFP compares access, staffing, and the pilot.",
      date: "2026-09-08",
      links: [
        ["/services", "campus marketing services"],
        ["/insights/college-marketing-agency", "college marketing company"],
        ["/work/night-school-tour-fall-2026-nutrl-beatbox", "Fall 2026 Night School Tour"],
      ],
      once: ["/insights/college-marketing-agency"],
      facts: [/13 shows from Aug 17 to Oct 10, 2026/, /12 campus markets in 10 states/],
    },
    "campus-ambassador-content-rights": {
      title: "Campus Ambassador Content Rights: Buyer Checklist",
      metaTitle: "Campus Ambassador Content Rights: Buyer Checklist",
      metaDescription:
        "Clarify campus ambassador content rights before launch. Compare organic reposting, paid use, approvals, permissions, and end-of-term takedowns.",
      date: "2026-10-01",
      links: [
        ["/insights/topics/student-influencers", "student influencer marketing"],
        ["/insights/college-brand-ambassador-program", "college brand ambassador program"],
        ["/insights/campus-brand-activation-agency", "hiring a campus brand activation agency"],
        ["/work/polymarket-night-school-promo-codes", "Polymarket Night School promo codes"],
      ],
      once: [
        "/insights/topics/student-influencers",
        "/insights/college-brand-ambassador-program",
        "/insights/campus-brand-activation-agency",
      ],
      facts: [
        /449 new Polymarket accounts/,
        /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/,
      ],
    },
    "campus-bookstore-product-placement": {
      title: "Campus Bookstore Product Placement: Buyer Guide",
      metaTitle: "Campus Bookstore Product Placement: Buyer Guide",
      metaDescription:
        "Evaluate campus bookstore product placement with clear buying authority, shelf terms, inventory ownership, replenishment, and sales reporting.",
      date: "2026-09-13",
      links: [
        ["/insights/campus-brand-activation-agency", "on-campus activation"],
        ["/insights/college-marketing-agency", "college ad agency"],
        ["/work/nutrl-night-school-tour-product-placement", "NÜTRL Night School Tour product placement"],
      ],
      once: ["/insights/campus-brand-activation-agency", "/insights/college-marketing-agency"],
      facts: [
        /350 venue case buys/,
        /75 additional cases through local organization partners/,
        /roughly 5M social insights/,
        /estimated \$175,000 in paid media value/,
      ],
    },
  };

  for (const [slug, spec] of Object.entries(specs)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaTitle, spec.metaTitle, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.equal(post.date, spec.date, slug);
    assert.equal(post.dateModified, "2026-12-20", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);
    assert.ok(readableSentences(post.excerpt) <= 3, `${slug} excerpt`);

    let run = 0;
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type === "figure" && block.caption) {
        run += 1;
        assert.ok(run <= 4, `${slug} caption run of ${run}`);
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      const count = readableSentences(text);
      assert.ok(count <= 3, `${slug} has ${count} sentences: ${text.slice(0, 90)}`);
      assert.ok(run <= 4, `${slug} run of ${run}: ${text.slice(0, 80)}`);
    }

    const found = bodyLinks(post);
    for (const [href, anchor] of spec.links) {
      const hits = found.filter((link) => link.href === href && link.anchor === anchor);
      assert.equal(hits.length, 1, `${slug} ${anchor}`);
    }
    for (const href of spec.once) {
      assert.equal(found.filter((link) => link.href === href).length, 1, `${slug} ${href} once`);
    }
    const body = post.body
      .filter((block) => block.type === "p")
      .map((block) => plain(block.html))
      .join("\n");
    for (const fact of spec.facts) assert.match(body, fact, slug);
    assert.equal(body.includes("$50,000"), false, slug);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      "2026-12-20T00:00:00.000Z",
      slug,
    );
  }

  const rfp = bodyLinks(getPost("campus-marketing-agency-rfp"));
  assert.equal(
    rfp.some((link) => link.href === "/services" && /campus marketing agency/i.test(link.anchor)),
    false,
  );
  assert.equal(getPost("college-marketing-agency").dateModified, "2026-12-16");
  assert.equal(getPost("campus-brand-activation-agency").dateModified, "2026-12-17");
  assert.equal(getPost("college-brand-ambassador-program").dateModified, "2026-12-17");
  assert.equal(insightTopicSitemapLastModified("campus-events-and-activations"), "2026-12-20");
  assert.equal(insightTopicSitemapLastModified("student-influencers"), "2026-12-18");
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
});

test("December 21 5 PM ranking-drop articles add exact anchors and fix paragraph structure", () => {
  const { getPost } = load(resolveSrc(path.join(__dirname, "../src/lib/content")));
  const { default: sitemap } = load(resolveSrc(path.join(__dirname, "../src/lib/sitemap")));
  const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));

  function links(html) {
    return [...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((match) => ({
      href: match[1],
      anchor: match[2],
    }));
  }

  function readableSentences(text) {
    let normalized = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1");
    normalized = normalized.replace(/https?:\/\/\S+/gi, "");
    normalized = normalized.replace(
      /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e|U\.S|U\.K|Inc|Ltd|Co|a\.m|p\.m)\./gi,
      (match) => match.replaceAll(".", ""),
    );
    normalized = normalized.replace(/(\d)\.(?=\d)/g, "$1");
    return normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part)).length;
  }

  function bodyLinks(post) {
    return post.body
      .filter((block) => block.type === "p" || block.type === "ul" || block.type === "ol" || block.type === "table")
      .flatMap((block) => {
        const html =
          block.html ||
          (block.items || []).join("\n") ||
          [...(block.columns || []), ...(block.rows || []).flat()].join(" ");
        return links(html);
      });
  }

  const specs = {
    "college-marketing-for-restaurant-brands": {
      title: "College Marketing for Restaurant Brands: Permits, Codes, and Dining",
      metaTitle: "College Marketing for Restaurant Brands",
      metaDescription:
        "Plan college marketing for restaurant brands with a dining yes, a tracked coupon, and the local food permit before any campus sample. Send a brief.",
      date: "2026-11-21",
      links: [
        ["/insights/college-marketing-agency", "college branding agency"],
        ["/insights/college-sports-marketing-agency", "college sports event marketing"],
        ["/insights/campus-product-launch", "campus brand rollout"],
        ["/work/nutrl-night-school-tour-product-placement", "NÜTRL Night School Tour product placement"],
      ],
      facts: [
        /350 venue case buys/,
        /75 additional cases through local organization partners/,
        /roughly 5M social insights/,
        /estimated \$175,000 in paid media value/,
      ],
      absent: ["$50,000"],
    },
    "college-brand-ambassadors": {
      title: "College Brand Ambassadors: A Launch Checklist for Brands",
      metaTitle: "College Brand Ambassadors Launch Checklist",
      metaDescription:
        "Plan a college brand ambassadors program with clear roles, campus selection, weekly tasks, proof of work, and a launch checklist. Send a brief.",
      date: "2026-08-12",
      links: [
        ["/insights/college-marketing-agency", "college engagement marketing agency"],
        ["/insights/college-brand-ambassador-program", "ambassador programs for college students"],
        ["/insights/college-brand-ambassador-program", "college ambassador programs"],
        ["/insights/spring-break-marketing-agency", "spring break marketing"],
        ["/work/polymarket-night-school-promo-codes", "Polymarket Night School promo codes"],
      ],
      facts: [
        /449 new Polymarket accounts/,
        /336 of them \(75%\) placed at least one trade, for 4,911 trades in total/,
      ],
      absent: ["$402K", "$21.6K"],
    },
    "college-welcome-bag-inserts": {
      title: "College Welcome Bag Inserts: A Buyer Guide",
      metaTitle: "College Welcome Bag Inserts: A Buyer Guide",
      metaDescription:
        "Plan college welcome bag inserts with clear placement terms, product specifications, packing checks, distribution proof, and student follow-up.",
      date: "2026-09-10",
      links: [
        ["/insights/college-marketing-agency", "college branding agency"],
        ["/insights/campus-product-launch", "campus brand rollout"],
        ["/insights/college-brand-ambassador-program", "college brand ambassador programs"],
        ["/work/beatbox-austin-takeover-camp-on-west", "BeatBox Austin takeover at CAMP on West"],
      ],
      facts: [/246 BeatBox items sold that night/, /233 all-flavors units and 13 BeatBox cocktails/],
      absent: ["$50,000"],
    },
  };

  for (const [slug, spec] of Object.entries(specs)) {
    const post = getPost(slug);
    assert.equal(post.title, spec.title, slug);
    assert.equal(post.metaTitle, spec.metaTitle, slug);
    assert.equal(post.metaDescription, spec.metaDescription, slug);
    assert.ok(
      post.metaDescription.length >= 140 && post.metaDescription.length <= 160,
      `${slug} description ${post.metaDescription.length}`,
    );
    assert.equal(post.date, spec.date, slug);
    assert.equal(post.dateModified, "2026-12-21", slug);
    assert.equal(post.body.some((block) => block.type === "h1"), false, slug);
    assert.ok(readableSentences(post.excerpt) <= 3, `${slug} excerpt`);

    let run = 1;
    for (const block of post.body) {
      if (block.type === "h2" || block.type === "h3") {
        run = 0;
        continue;
      }
      if (block.type === "figure" && block.caption) {
        run += 1;
        assert.ok(run <= 4, `${slug} caption run of ${run}`);
        continue;
      }
      if (block.type !== "p") continue;
      run += 1;
      const text = plain(block.html);
      const count = readableSentences(text);
      assert.ok(count <= 3, `${slug} has ${count} sentences: ${text.slice(0, 120)}`);
      assert.ok(run <= 4, `${slug} run of ${run}: ${text.slice(0, 80)}`);
    }

    const found = bodyLinks(post);
    for (const [href, anchor] of spec.links) {
      const hits = found.filter((link) => link.href === href && link.anchor === anchor);
      assert.equal(hits.length, 1, `${slug} ${anchor}`);
    }
    const body = post.body
      .filter((block) => block.type === "p")
      .map((block) => plain(block.html))
      .join("\n");
    for (const fact of spec.facts) assert.match(body, fact, slug);
    for (const needle of spec.absent) assert.equal(body.includes(needle), false, `${slug} ${needle}`);
    assert.equal(
      byLoc.get(`https://collegiateagency.com/insights/${slug}`).lastModified.toISOString(),
      "2026-12-21T00:00:00.000Z",
      slug,
    );
  }

  assert.equal(getPost("college-marketing-agency").dateModified, "2026-12-16");
  assert.equal(getPost("college-sports-marketing-agency").dateModified, "2026-12-16");
  assert.equal(getPost("campus-product-launch").dateModified, "2026-12-18");
  assert.equal(getPost("spring-break-marketing-agency").dateModified, "2026-12-19");
  assert.equal(getPost("college-brand-ambassador-program").dateModified, "2026-12-17");
  assert.equal(byLoc.get("https://collegiateagency.com/insights").lastModified.toISOString(), "2026-12-21T00:00:00.000Z");
});

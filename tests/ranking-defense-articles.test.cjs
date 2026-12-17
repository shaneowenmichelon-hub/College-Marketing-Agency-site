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
  assert.match(body, /\$150 \/ ambassador \/ month/);
  assert.match(body, /\$1,500 per sorority \(chapter\)/);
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
  assert.deepEqual(anchors("college-brand-ambassadors"), ["college ambassador programs"]);
  assert.deepEqual(anchors("student-ambassador-marketing"), ["college brand ambassador program"]);
  assert.equal(getPost("college-brand-ambassadors").dateModified, "2026-11-22");
  assert.equal(getPost("student-ambassador-marketing").dateModified, "2026-11-22");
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

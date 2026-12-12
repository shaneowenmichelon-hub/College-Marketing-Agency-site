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
  m.require = (id) => (id.startsWith("@/") ? load(resolveSrc(path.join(root, "src", id.slice(2)))) : require(id));
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  m._compile(compiled, file);
  return m.exports;
}

const campuses = load(resolveSrc(path.join(root, "src/lib/ambassadors/campuses")));
const phone = load(resolveSrc(path.join(root, "src/lib/ambassadors/phone")));
const student = load(resolveSrc(path.join(root, "src/lib/ambassadors/student")));
const score = load(resolveSrc(path.join(root, "src/lib/ambassadors/score")));
const doc = load(resolveSrc(path.join(root, "src/lib/ambassadors/doc")));
const csv = load(resolveSrc(path.join(root, "src/lib/ambassadors/csv")));
const site = load(resolveSrc(path.join(root, "src/site.config")));

test("network campuses and the schools brands ask for share one key", () => {
  for (const campus of site.siteConfig.campuses) {
    const normalized = campuses.normalizeCampus(campus.school);
    assert.equal(normalized.matched, true, campus.school);
    assert.equal(normalized.label, campus.school);
  }
  assert.equal(campuses.normalizeCampus("UCLA").key, "ucla");
  assert.equal(campuses.normalizeCampus("University of California, Los Angeles").key, "ucla");
  assert.equal(campuses.normalizeCampus("UIUC").key, "illinois");
  assert.equal(campuses.normalizeCampus("UF").key, "florida");
  assert.equal(campuses.normalizeCampus("University of Florida").key, "florida");
  assert.equal(campuses.normalizeCampus("UC Berkeley").key, "uc-berkeley");
  assert.equal(campuses.normalizeCampus("Tulane University").key, "tulane");
  assert.equal(campuses.normalizeCampus("University of Texas at Austin").key, "ut-austin");
  const custom = campuses.normalizeCampus("Westfield College");
  assert.equal(custom.matched, false);
  assert.equal(campuses.normalizeCampus("westfield college").key, custom.key);
});

test("phone numbers and current students", () => {
  assert.equal(phone.normalizePhone("(504) 555-0199"), "+15045550199");
  assert.equal(phone.normalizePhone("5045550199"), "+15045550199");
  assert.equal(phone.normalizePhone("+1 504 555 0199"), "+15045550199");
  assert.equal(phone.normalizePhone("555"), null);
  assert.equal(student.isCurrentStudent(2025, 2026), false);
  assert.equal(student.isCurrentStudent(2026, 2026), true);
  assert.equal(student.isCurrentStudent(2032, 2026), true);
  assert.equal(student.isCurrentStudent(2033, 2026), false);
});

test("hidden campaigns never reach an ambassador, and Have Blue is Tulane only", () => {
  const store = doc.emptyDoc();
  doc.seedIfNeeded(store, "2026-12-12T00:00:00.000Z");
  const byId = Object.fromEntries(store.campaigns.map((campaign) => [campaign.id, campaign]));
  assert.equal(byId.camp_have_blue_tulane.status, "live");
  assert.equal(byId.camp_have_blue_tulane.payCents, null);
  assert.equal(byId.camp_have_blue_tulane.slots, null);
  assert.match(byId.camp_have_blue_tulane.deliverables, /to be confirmed/i);
  assert.equal(byId.camp_kbeauty_ceo_talks.status, "draft");
  assert.equal(byId.camp_skincare_ugc.status, "draft");
  assert.equal(byId.camp_skincare_ugc.slots, 25);
  assert.equal(byId.camp_kbeauty_ceo_talks.payCents, null);
  assert.equal(byId.camp_skincare_ugc.payCents, null);

  const created = doc.saveApplication(store, {
    fullName: "Alex Rivera",
    email: "alex@tulane.edu",
    phone: "+15045550199",
    campusRaw: "Tulane",
    gradYear: 2028,
    instagram: "@alex",
    tiktok: "",
    igFollowers: 2200,
    ttFollowers: null,
    greekOrg: "Kappa",
    clubs: "Marketing club",
    why: "I run chapter events.",
    major: "Marketing",
    city: "New Orleans",
    state: "LA",
    niche: "Lifestyle",
    source: "seo",
    sourceTag: "",
  });
  assert.equal(created.kind, "created");
  assert.equal(created.ambassador.status, "questionnaire_sent");
  assert.equal(created.ambassador.campusKey, "tulane");
  assert.equal(created.ambassador.questions.length >= 6, true);
  assert.equal(created.ambassador.questions.length <= 10, true);

  const answers = created.ambassador.questions.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    answer: "I show up, text back the same morning, and I already staff chapter events every week on campus.",
  }));
  doc.saveAnswers(store, created.ambassador.questionnaireToken, answers);
  const scored = score.checklistScore({
    campusLabel: created.ambassador.campusLabel,
    gradYear: 2028,
    instagram: "alex",
    tiktok: "",
    igFollowers: 2200,
    ttFollowers: null,
    greekOrg: "Kappa",
    clubs: "Marketing club",
    why: "I run chapter events.",
    answers,
  });
  assert.equal(scored.score >= 70, true);
  assert.equal(scored.recommendation, "approve");
  doc.saveScore(store, created.ambassador.id, scored);
  doc.setApplicantStatus(store, created.ambassador.id, "approved");

  const visible = doc.campaignsForAmbassador(store, created.ambassador.id).map((row) => row.campaign.id);
  assert.deepEqual(visible, ["camp_have_blue_tulane"]);

  const ucla = doc.saveApplication(store, {
    fullName: "Blake Chen",
    email: "blake@ucla.edu",
    phone: "+13105550100",
    campusRaw: "UCLA",
    gradYear: 2027,
    instagram: "blake",
    tiktok: "blake",
    igFollowers: 800,
    ttFollowers: 400,
    greekOrg: "",
    clubs: "",
    why: "",
    major: "",
    city: "",
    state: "",
    niche: "",
    source: "apply-link",
    sourceTag: "greek-council",
  });
  doc.setApplicantStatus(store, ucla.ambassador.id, "approved");
  assert.deepEqual(doc.campaignsForAmbassador(store, ucla.ambassador.id), []);

  const application = doc.applyToCampaign(store, created.ambassador.id, "camp_have_blue_tulane", new Date("2026-12-12T00:00:00.000Z"));
  assert.equal(application.status, "applied");
  assert.throws(() => doc.applyToCampaign(store, ucla.ambassador.id, "camp_have_blue_tulane", new Date("2026-12-12T00:00:00.000Z")));
  const selected = doc.decideApplication(store, application.id, "selected");
  assert.equal(selected.application.status, "selected");

  const counts = doc.campusCounts(store);
  assert.equal(counts.find((row) => row.campusKey === "tulane").approved, 1);
  assert.equal(counts.find((row) => row.campusKey === "ucla").approved, 1);
  assert.equal(counts.find((row) => row.campusKey === "illinois").approved, 0);
  assert.equal(counts.find((row) => row.campusKey === "florida").approved, 0);

  store.campaigns.find((campaign) => campaign.id === "camp_skincare_ugc").status = "live";
  const afterPublish = doc.campaignsForAmbassador(store, ucla.ambassador.id).map((row) => row.campaign.id);
  assert.deepEqual(afterPublish, ["camp_skincare_ugc"]);
  assert.equal(doc.campaignsForAmbassador(store, created.ambassador.id).some((row) => row.campaign.status === "draft"), false);
});

test("csv import approves existing ambassadors and keeps drafts hidden from the public bundle list", () => {
  const parsed = csv.csvToImportRows("full_name,email,phone,campus,grad_year,greek_org\nSam Lee,sam@illinois.edu,2175550100,UIUC,2028,Alpha\n");
  assert.equal(parsed.errors.length, 0);
  const store = doc.emptyDoc();
  doc.seedIfNeeded(store);
  const result = doc.importAmbassadors(store, parsed.rows);
  assert.equal(result.imported, 1);
  assert.equal(store.ambassadors[0].status, "approved");
  assert.equal(store.ambassadors[0].campusKey, "illinois");
  assert.equal(store.ambassadors[0].source, "import");

  const robots = fs.readFileSync(path.join(root, "src/app/robots.ts"), "utf8");
  const sitemap = fs.readFileSync(path.join(root, "src/app/sitemap.ts"), "utf8");
  const nav = fs.readFileSync(path.join(root, "src/components/Navbar.tsx"), "utf8");
  assert.match(robots, /\/dashboard/);
  assert.equal(sitemap.includes("/dashboard"), false);
  assert.equal(nav.includes("/dashboard"), false);
  const login = fs.readFileSync(path.join(root, "src/components/ambassadors/LoginForm.tsx"), "utf8");
  assert.equal(login.includes("persist"), false);
  assert.equal(login.includes("/lib/ambassadors/doc"), false);
});

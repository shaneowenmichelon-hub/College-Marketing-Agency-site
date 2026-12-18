const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const jusCollege = /jus[\s_-]?college/i;
const priceToken = /\$\d[\d,]*(?:\.\d+)?[kK]?/g;
const allowedPrice = /\$1,000 to \$150,000|\$1,000–\$150,000|\$1,000-\$150,000|\$175,000 in paid media value|\$175,000 in estimated paid media value|package was \$2,500|\$2,500 package|\$2,500 campaign|\$2,500 figure|\$100,000 grant/g;
const nutrlFee = /(?:\$50,?000|\$50[kK])/;

function articles() {
  return fs
    .readdirSync(path.join(root, "content/blog"))
    .filter((name) => name.endsWith(".mdx"))
    .map((name) => path.join(root, "content/blog", name));
}

function leftoverPrices(text) {
  return (text.replace(allowedPrice, "").match(priceToken) || []);
}

test("articles do not name Jus College", () => {
  const hits = [];
  for (const file of articles()) {
    const text = fs.readFileSync(file, "utf8");
    if (jusCollege.test(text)) hits.push(path.relative(root, file));
  }
  assert.deepEqual(hits, []);
});

test("article dollar amounts are only the sponsorship range or a campaign result", () => {
  const hits = [];
  for (const file of articles()) {
    const text = fs.readFileSync(file, "utf8");
    const prices = leftoverPrices(text);
    if (prices.length) hits.push(`${path.relative(root, file)}: ${prices.join(", ")}`);
  }
  assert.deepEqual(hits, []);
});

function publicCopyFiles() {
  const acc = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".next" || entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(tsx?|mdx?|txt|py)$/.test(entry.name)) acc.push(full);
    }
  }
  for (const dir of ["content/blog", "src", "scripts"]) walk(path.join(root, dir));
  return acc;
}

test("NÜTRL sponsorship fee stays off public copy", () => {
  const hits = [];
  for (const file of publicCopyFiles()) {
    const text = fs.readFileSync(file, "utf8");
    if (!/N[ÜU]TRL|NUTRL/i.test(text)) continue;
    if (nutrlFee.test(text)) hits.push(path.relative(root, file));
  }
  assert.deepEqual(hits, []);
  const publisher = fs.readFileSync(path.join(root, "scripts/collegiate_seo_autopublish.py"), "utf8");
  assert.equal(publisher.includes("on a $50,000 sponsorship"), false);
  assert.match(publisher, /nutrl-sponsorship-fee/);
});

test("banned phrases block Jus College", () => {
  const list = fs.readFileSync(path.join(root, "content/seo/banned-phrases.txt"), "utf8");
  for (const phrase of ["Jus College", "JusCollege", "jus-college", "jus_college"]) {
    assert.match(list, new RegExp(`^${phrase}$`, "m"));
  }
});

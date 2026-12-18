const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const jusCollege = /jus[\s_-]?college/i;
const priceToken = /\$\d[\d,]*(?:\.\d+)?[kK]?/g;
const allowedPrice = /\$1,000 to \$150,000|\$1,000–\$150,000|\$1,000-\$150,000|\$175,000 in paid media value|\$175,000 in estimated paid media value|on a \$50,000 sponsorship|package was \$2,500|\$2,500 package|\$2,500 campaign|\$2,500 figure|\$100,000 grant/g;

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

test("banned phrases block Jus College", () => {
  const list = fs.readFileSync(path.join(root, "content/seo/banned-phrases.txt"), "utf8");
  for (const phrase of ["Jus College", "JusCollege", "jus-college", "jus_college"]) {
    assert.match(list, new RegExp(`^${phrase}$`, "m"));
  }
});

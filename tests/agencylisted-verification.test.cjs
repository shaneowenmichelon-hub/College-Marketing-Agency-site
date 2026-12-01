const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { match } = require("next/dist/compiled/path-to-regexp");

const root = path.join(__dirname, "..");
const TOKEN = "al_15473110cd348d6b7578ddaf";
const URL_PATH = "/.well-known/agencylisted.txt";

test("Agency Listed verification file is exactly the token", () => {
  const bytes = fs.readFileSync(path.join(root, "public/.well-known/agencylisted.txt"));
  assert.equal(bytes.toString("utf8"), `${TOKEN}\n`);
});

test("nothing redirects or blocks /.well-known/agencylisted.txt on the apex", async () => {
  for (const file of ["middleware.ts", "src/middleware.ts", "src/proxy.ts", "proxy.ts"]) {
    assert.equal(fs.existsSync(path.join(root, file)), false, `${file} would intercept /.well-known`);
  }

  const nextConfig = (await import("../next.config.mjs")).default;
  assert.notEqual(nextConfig.trailingSlash, true);
  assert.equal(nextConfig.rewrites, undefined);
  assert.equal(nextConfig.headers, undefined);

  const rules = await nextConfig.redirects();
  for (const rule of rules) {
    const hit = match(rule.source, { decode: decodeURIComponent })(URL_PATH);
    if (!hit) continue;
    assert.ok(Array.isArray(rule.has), `redirect ${rule.source} matches ${URL_PATH} on every host`);
    const hosts = rule.has.filter((condition) => condition.type === "host").map((condition) => condition.value);
    assert.ok(hosts.length > 0, `redirect ${rule.source} matches ${URL_PATH} without a host condition`);
    for (const host of hosts) {
      assert.equal(new RegExp(host).test("collegiateagency.com"), false, host);
    }
  }

  const robots = fs.readFileSync(path.join(root, "src/app/robots.ts"), "utf8");
  assert.equal(/well-known/.test(robots), false);

  const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.equal(vercel.rewrites, undefined);
  assert.equal(vercel.headers, undefined);
  assert.equal(vercel.cleanUrls, undefined);
  assert.notEqual(vercel.trailingSlash, true);
  for (const rule of vercel.redirects) {
    const hit = match(rule.source, { decode: decodeURIComponent })(URL_PATH);
    if (!hit) continue;
    const hosts = (rule.has || []).filter((condition) => condition.type === "host");
    assert.ok(hosts.length > 0, `vercel redirect ${rule.source} matches ${URL_PATH} on the apex`);
    for (const host of hosts) {
      assert.equal(new RegExp(host.value).test("collegiateagency.com"), false, host.value);
    }
  }
});

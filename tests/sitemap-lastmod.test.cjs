const test = require("node:test");
const assert = require("node:assert/strict");
const { execSync } = require("node:child_process");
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
  m.require = (id) =>
    id.startsWith("@/") ? load(resolveSrc(path.join(root, "src", id.slice(2)))) : require(id);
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

function git(command) {
  return execSync(command, { cwd: root, encoding: "utf8" }).trim();
}

function shallowCheckout() {
  try {
    return git("git rev-parse --is-shallow-repository") === "true";
  } catch (error) {
    console.warn(`sitemap lastmod: git unavailable (${error.message}); skipped source-date check. CI should checkout with fetch-depth: 0.`);
    return "unavailable";
  }
}

const shallow = shallowCheckout();

test(
  "static route lastmod is the newest git date of the files that render the route",
  { skip: shallow === true ? "shallow git checkout; skipped source-date check. Use fetch-depth: 0." : shallow === "unavailable" },
  () => {
    const { STATIC_ROUTE_SOURCES, STATIC_ROUTE_UPDATED } = load(resolveSrc(path.join(root, "src/lib/route-updated")));
    const { default: sitemap } = load(resolveSrc(path.join(root, "src/lib/sitemap")));
    const { posts } = load(resolveSrc(path.join(root, "src/lib/content")));

    const routes = Object.keys(STATIC_ROUTE_UPDATED);
    assert.deepEqual(Object.keys(STATIC_ROUTE_SOURCES), routes);

    for (const route of routes) {
      const files = STATIC_ROUTE_SOURCES[route];
      assert.ok(files.length > 0, route);
      let newest = "";
      for (const file of files) {
        assert.equal(fs.existsSync(path.join(root, file)), true, file);
        const date = git(`git log -1 --format=%cs -- ${file}`);
        assert.match(date, /^\d{4}-\d{2}-\d{2}$/, `${file} ${date}`);
        if (date > newest) newest = date;
      }
      assert.ok(
        STATIC_ROUTE_UPDATED[route] >= newest,
        `${route} STATIC_ROUTE_UPDATED ${STATIC_ROUTE_UPDATED[route]} is older than ${newest} (${files.join(", ")})`,
      );
    }

    const byLoc = new Map(sitemap().map((entry) => [entry.url, entry]));
    const latestArticle = posts.reduce((latest, post) => {
      const stamp = post.dateModified ?? post.date;
      return stamp > latest ? stamp : latest;
    }, "");
    for (const route of routes) {
      const loc = route === "/" ? "https://collegiateagency.com" : `https://collegiateagency.com${route}`;
      const expected =
        route === "/insights" && latestArticle > STATIC_ROUTE_UPDATED[route]
          ? latestArticle
          : STATIC_ROUTE_UPDATED[route];
      assert.equal(byLoc.get(loc).lastModified.toISOString(), `${expected}T00:00:00.000Z`, route);
    }
  },
);

function urlBlocks(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
}

function locOf(block) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/);
  assert.ok(loc, block.slice(0, 80));
  return loc[1];
}

test("insight article sitemap lastmod matches Article schema and is not in the future", async () => {
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { default: sitemap, renderSitemapXml } = load(resolveSrc(path.join(root, "src/lib/sitemap")));
  const { posts } = load(resolveSrc(path.join(root, "src/lib/content")));
  const { articleSchemaDateModified } = load(resolveSrc(path.join(root, "src/lib/seo")));
  const { entriesFromSitemapXml, urlsForIndexNow, INDEXNOW_WINDOW_MS } = load(
    resolveSrc(path.join(root, "src/lib/indexnow")),
  );
  const { ArticleJsonLd } = load(resolveSrc(path.join(root, "src/components/seo/JsonLd")));
  const { GET } = load(resolveSrc(path.join(root, "src/app/sitemap.xml/route")));

  const entries = sitemap();
  const xml = renderSitemapXml(entries);
  const served = await GET().text();
  assert.equal(served, xml);

  const blocks = urlBlocks(xml);
  const byLoc = new Map(blocks.map((block) => [locOf(block), block]));
  const now = Date.now();

  for (const block of blocks) {
    const loc = locOf(block);
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/);
    if (!lastmod) continue;
    const time = new Date(lastmod[1]).getTime();
    assert.equal(Number.isFinite(time), true, loc);
    assert.ok(time <= now, `${loc} lastmod ${lastmod[1]} is in the future`);
    const imageAt = block.indexOf("<image:image>");
    if (imageAt !== -1) {
      assert.ok(block.indexOf("<lastmod>") < imageAt, `${loc} lastmod is after image:image`);
    }
  }

  assert.ok(posts.length > 0);
  for (const post of posts) {
    const url = `https://collegiateagency.com/insights/${post.slug}`;
    const block = byLoc.get(url);
    assert.ok(block, `${url} missing from sitemap`);
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/);
    assert.ok(lastmod, `${url} has no lastmod`);

    const html = renderToStaticMarkup(
      createElement(ArticleJsonLd, {
        title: post.title,
        description: post.excerpt,
        slug: post.slug,
        date: post.date,
        dateModified: post.dateModified,
        image: post.image,
        author: post.author,
        abstract: post.shortAnswer,
      }),
    );
    const jsonText = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonText, `${post.slug} Article JSON-LD`);
    const schemaDate = JSON.parse(jsonText[1]).dateModified;
    assert.equal(schemaDate, articleSchemaDateModified(post), post.slug);
    const expected = schemaDate.length === 10 ? `${schemaDate}T00:00:00.000Z` : new Date(schemaDate).toISOString();
    assert.equal(lastmod[1], expected, post.slug);
  }

  const articleUrls = blocks.map(locOf).filter((url) => {
    const path = url.replace("https://collegiateagency.com", "");
    return path.startsWith("/insights/") && !path.startsWith("/insights/topics/");
  });
  assert.equal(articleUrls.length, posts.length);
  for (const url of articleUrls) {
    assert.match(byLoc.get(url), /<lastmod>[^<]+<\/lastmod>/, url);
  }

  // IndexNow still submits only URLs inside 72 hours. A recent article is in.
  // An older article is out. The whole sitemap is not submitted.
  const parsed = entriesFromSitemapXml(xml);
  const fixedNow = Date.parse("2026-12-14T16:00:00.000Z");
  const submitted = new Set(urlsForIndexNow(parsed, fixedNow));
  assert.ok(submitted.size > 0);
  assert.ok(submitted.size < parsed.length);
  for (const post of posts) {
    const stamp = articleSchemaDateModified(post);
    const iso = stamp.length === 10 ? `${stamp}T00:00:00.000Z` : stamp;
    const url = `https://collegiateagency.com/insights/${post.slug}`;
    const inWindow = new Date(iso).getTime() >= fixedNow - INDEXNOW_WINDOW_MS;
    assert.equal(submitted.has(url), inWindow, post.slug);
  }
});

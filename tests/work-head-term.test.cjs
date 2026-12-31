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
  m.require = (id) => {
    if (id === "next/link" || id === "next/image") {
      const Tag = id === "next/link" ? "a" : "img";
      const Component = (props) => {
        const { children, href, alt, src } = props;
        return require("react").createElement(Tag, { href, alt: alt || "", src }, children);
      };
      return { __esModule: true, default: Component };
    }
    if (id.startsWith("@/")) return load(resolveSrc(path.join(root, "src", id.slice(2))));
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

function loadTs(rel) {
  return load(resolveSrc(path.join(root, "src", rel.replace(/\.tsx?$/, ""))));
}

function linksIn(html) {
  return [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((match) => ({
    href: match[1],
    anchor: match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
  }));
}

test("/work sends the head term to the money page and field marketing to its own guide", () => {
  const { renderToStaticMarkup } = require("react-dom/server");
  const { createElement } = require("react");
  const { default: WorkPage } = loadTs("app/work/page.tsx");
  const pages = loadTs("lib/indexable-pages.ts");
  const html = renderToStaticMarkup(createElement(WorkPage));
  const links = linksIn(html);

  const headTerm = links.filter(
    (link) => link.href === "/insights/college-marketing-agency" && link.anchor === "campus marketing agency",
  );
  assert.equal(headTerm.length, 1);

  const collegeAnchor = links.filter(
    (link) => link.href === "/insights/college-marketing-agency" && link.anchor === "college marketing agency",
  );
  assert.equal(collegeAnchor.length, 1);

  const fieldLinks = links.filter((link) => link.href === "/insights/campus-field-marketing-agency");
  assert.ok(fieldLinks.length >= 1);
  assert.equal(
    fieldLinks.some((link) => link.anchor === "campus marketing agency" || link.anchor === "college marketing agency"),
    false,
  );
  assert.equal(
    fieldLinks.some((link) => link.anchor === "campus field marketing"),
    true,
  );

  for (const slug of [
    "/work/polymarket-night-school-promo-codes",
    "/work/beatbox-austin-takeover-camp-on-west",
    "/work/night-school-tour-fall-2026-nutrl-beatbox",
  ]) {
    assert.equal(html.includes(`href="${slug}"`), true, slug);
  }
  assert.equal(html.includes("nutrl-night-school-tour-product-placement"), false);

  assert.equal(pages.WORK_TITLE, "Campus Marketing Case Studies for Brands");
  assert.equal(pages.WORK_H1, "Campus campaigns brands hire Collegiate Agency to run.");
  assert.match(html, /These write-ups show what hiring a/);
  assert.match(html, /Events, sampling, and street teams are/);
});

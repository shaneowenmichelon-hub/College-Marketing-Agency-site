import fs from "node:fs";
import path from "node:path";
import { assertArticleFaqs, type ArticleFaq } from "@/lib/article-faq";
import type { ArticleBlock, Post, PostCategory } from "@/lib/content";
import { resolvePublicImage } from "@/lib/image-intrinsic";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

/**
 * `/insights/topics/<slug>` is the topic hub path. An article cannot use this
 * slug or the static route would hide it.
 */
export const RESERVED_INSIGHT_SLUGS = new Set(["topics"]);

export function assertInsightArticleSlug(slug: string, file = slug): void {
  if (RESERVED_INSIGHT_SLUGS.has(slug)) {
    throw new Error(
      `${file} uses reserved slug "${slug}". /insights/${slug} is the topic hub path, not an article URL.`,
    );
  }
}

const VALID_CATEGORIES: PostCategory[] = [
  "Campus Strategy",
  "Ambassadors",
  "Brand Ambassadors",
  "Events",
  "Product Placement",
];

function parseValue(raw: string): string | string[] {
  const value = raw.trim();
  if (value.startsWith("[") && value.endsWith("]")) {
    return value
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^['\"]|['\"]$/g, ""))
      .filter(Boolean);
  }
  return value.replace(/^['\"]|['\"]$/g, "");
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * `faq:` is a list of `question` / `answer` pairs. Answers stay on one line so
 * the simple key parser never has to understand nested YAML. The block is
 * removed before that parser runs.
 */
function parseFaqBlock(lines: string[], start: number): { faqs: ArticleFaq[]; next: number } {
  const faqs: ArticleFaq[] = [];
  let i = start;
  while (i < lines.length) {
    const questionLine = lines[i].match(/^\s*-\s+question:\s*(.*)$/);
    if (!questionLine) break;
    const question = unquote(questionLine[1]);
    i += 1;
    if (i >= lines.length) throw new Error(`FAQ item is missing an answer: ${question}`);
    const answerLine = lines[i].match(/^\s+answer:\s*(.*)$/);
    if (!answerLine) throw new Error(`FAQ item is missing an answer: ${question}`);
    const answer = unquote(answerLine[1]).replace(/\s+/g, " ").trim();
    if (!question || !answer) throw new Error("FAQ question and answer must both be set");
    faqs.push({ question, answer });
    i += 1;
  }
  if (!faqs.length) throw new Error("faq: block has no questions");
  return { faqs, next: i };
}

function parseFrontmatter(source: string): {
  data: Record<string, string | string[]>;
  body: string;
  faq?: ArticleFaq[];
} {
  const match = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error("Blog post is missing YAML frontmatter delimiters");

  const lines = match[1].split("\n");
  const data: Record<string, string | string[]> = {};
  let faq: ArticleFaq[] | undefined;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (/^faq:\s*$/.test(line.trim())) {
      const parsed = parseFaqBlock(lines, i + 1);
      faq = parsed.faqs;
      i = parsed.next - 1;
      continue;
    }
    const index = line.indexOf(":");
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    data[key] = parseValue(value);
  }

  return { data, body: match[2].trim(), faq };
}

function asString(data: Record<string, string | string[]>, key: string): string {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Blog post frontmatter field \"${key}\" must be a string`);
  }
  return value.trim();
}

/** Visible short answers stay quotable: long enough to stand alone, short enough to scan. */
export function shortAnswerWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function assertShortAnswer(file: string, text: string): void {
  const words = shortAnswerWordCount(text);
  if (words < 40 || words > 70) {
    throw new Error(`${file} shortAnswer is ${words} words; expected 40-70`);
  }
}

function asStringArray(data: Record<string, string | string[]>, key: string): string[] {
  const value = data[key];
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

function paragraphToHtml(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, " ")
    .trim();
}

/** A markdown row: `| a | b |` → ["a", "b"]. Escaped \| stays literal. */
function splitTableRow(line: string): string[] {
  const inner = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let cur = "";
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === "\\" && inner[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (ch === "|") {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

/** True for a GFM separator row: `| --- | :---: |`. This is what marks a table. */
function isTableSeparator(line: string): boolean {
  const t = line.trim();
  if (!t.startsWith("|") || !t.includes("-")) return false;
  return splitTableRow(t).every((c) => /^:?-{1,}:?$/.test(c));
}

function alignmentsFrom(separator: string): ("left" | "center" | "right")[] {
  return splitTableRow(separator).map((c) => {
    const left = c.startsWith(":");
    const right = c.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}

function parseMarkdownBody(markdown: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  const lines = markdown.split("\n");
  let paragraph: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  /** Set by a "Table: ..." line, consumed by the next table. */
  let pendingCaption: string | undefined;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const html = paragraphToHtml(paragraph.join("\n"));
    if (html) blocks.push({ type: "p", html });
    paragraph = [];
  };

  const flushList = () => {
    if (!list) return;
    blocks.push({ type: list.type, items: list.items.map(paragraphToHtml) });
    list = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    // A markdown image on its own line is a figure. Leaving it in a paragraph
    // turns `![alt](src)` into a broken `!<a>` because the link rule strips
    // the bang. Raw HTML images never reach this branch: the publisher
    // rejects them, and a `<` here is ordinary paragraph text only if it
    // somehow passed that gate.
    if (line.includes("![")) {
      const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/);
      if (!image) throw new Error(`unsafe figure markdown: ${line}`);
      const alt = image[1].trim();
      const src = image[2].trim();
      if (!alt || /[<>]/.test(alt)) throw new Error(`figure alt is required: ${src}`);
      let caption = image[3]?.trim() || "";
      if (!caption && i + 1 < lines.length && /^caption:\s+\S/i.test(lines[i + 1].trim())) {
        caption = lines[i + 1].trim().replace(/^caption:\s+/i, "").trim();
        if (/[<>]/.test(caption)) throw new Error(`figure caption has raw HTML: ${src}`);
        i += 1;
      }
      if (caption && /[<>]/.test(caption)) throw new Error(`figure caption has raw HTML: ${src}`);
      flushParagraph();
      flushList();
      const { size } = resolvePublicImage(src);
      blocks.push({
        type: "figure",
        src,
        alt,
        ...(caption ? { caption } : {}),
        width: size.width,
        height: size.height,
      });
      continue;
    }

    // A pipe row followed by a separator row starts a GFM table. Checking the
    // separator is what distinguishes a table from a paragraph that merely
    // contains pipes.
    if (line.startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      flushParagraph();
      flushList();

      const columns = splitTableRow(line).map(paragraphToHtml);
      const align = alignmentsFrom(lines[i + 1]);
      const rows: string[][] = [];

      let j = i + 2;
      for (; j < lines.length; j++) {
        const rowLine = lines[j].trim();
        if (!rowLine.startsWith("|")) break;
        const cells = splitTableRow(rowLine).map(paragraphToHtml);
        // Ragged rows are padded rather than dropped, so a stray missing cell
        // never silently loses data from a published article.
        while (cells.length < columns.length) cells.push("");
        rows.push(cells.slice(0, columns.length));
      }

      blocks.push({
        type: "table",
        ...(pendingCaption ? { caption: pendingCaption } : {}),
        columns,
        rows,
        align: align.slice(0, columns.length),
      });
      pendingCaption = undefined;
      i = j - 1;
      continue;
    }

    // "Table: ..." on its own line becomes the next table's <caption>.
    const caption = line.match(/^Table:\s+(.+)$/i);
    if (caption) {
      flushParagraph();
      flushList();
      pendingCaption = caption[1].trim();
      continue;
    }

    if (line.startsWith("# ")) {
      // The page template renders the post title as the H1.
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", text: line.replace(/^###\s+/, "") });
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.replace(/^##\s+/, "") });
      continue;
    }

    const ul = line.match(/^[-*]\s+(.+)$/);
    if (ul) {
      flushParagraph();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(ul[1]);
      continue;
    }

    const ol = line.match(/^\d+\.\s+(.+)$/);
    if (ol) {
      flushParagraph();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(ol[1]);
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export function loadMdxPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const fullPath = path.join(BLOG_DIR, file);
      const { data, body, faq } = parseFrontmatter(fs.readFileSync(fullPath, "utf8"));
      const category = asString(data, "category") as PostCategory;
      if (!VALID_CATEGORIES.includes(category)) {
        throw new Error(`${file} has invalid category: ${category}`);
      }

      const parsedBody = parseMarkdownBody(body);
      const slug = asString(data, "slug");
      assertInsightArticleSlug(slug, file);
      const shortAnswer = typeof data.shortAnswer === "string" ? data.shortAnswer.trim() : "";
      if (shortAnswer) assertShortAnswer(file, shortAnswer);
      const topic = typeof data.topic === "string" ? data.topic.trim() : "";
      const post: Post = {
        slug,
        ...(topic ? { topic } : {}),
        title: asString(data, "title"),
        metaTitle: typeof data.metaTitle === "string" ? data.metaTitle : undefined,
        metaDescription: typeof data.metaDescription === "string" ? data.metaDescription : undefined,
        primaryKeyword: typeof data.primaryKeyword === "string" ? data.primaryKeyword : undefined,
        secondaryKeywords: asStringArray(data, "secondaryKeywords"),
        category,
        services: asStringArray(data, "services") as Post["services"],
        excerpt: asString(data, "excerpt"),
        ...(shortAnswer ? { shortAnswer } : {}),
        date: asString(data, "date"),
        dateModified: typeof data.dateModified === "string" ? data.dateModified : undefined,
        // Kept as written. `posts` resolves a missing or organization byline to the default author.
        author: typeof data.author === "string" ? data.author : undefined,
        art: typeof data.art === "string" ? data.art : undefined,
        image: typeof data.image === "string" ? data.image : undefined,
        imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : undefined,
        ...(typeof data.image === "string"
          ? (() => {
              const { size } = resolvePublicImage(data.image);
              return { imageWidth: size.width, imageHeight: size.height };
            })()
          : {}),
        imageCredit: typeof data.imageCredit === "string" ? data.imageCredit : undefined,
        imageSource: typeof data.imageSource === "string" ? data.imageSource : undefined,
        imageLicense: typeof data.imageLicense === "string" ? data.imageLicense : undefined,
        imageRights: data.imageRights === "owned" ? "owned" : undefined,
        ctaService: asString(data, "ctaService") as Post["ctaService"],
        ...(faq ? { faq } : {}),
        body: parsedBody,
        readingTime: "",
      };
      assertArticleFaqs(post.slug, post.faq);
      return post;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * In-house editorial + industry-reference case studies. Articles are original,
 * long-form Collegiate Agency writing. Industry benchmarks (engagement-rate
 * bands, audience-geography thresholds) are phrased as approximate guidance; any
 * Collegiate Agency / Night School figure must already exist in site.config.
 * IMPORTANT: never import a competitor's real clients or numbers here.
 */
import { getStat } from "@/site.config";
import type { ArticleFaq } from "@/lib/article-faq";
import { loadMdxPosts } from "@/lib/blog-files";
import { resolveArticleAuthor } from "@/lib/seo";

export type PostCategory =
  | "Campus Strategy"
  | "Ambassadors"
  | "Brand Ambassadors"
  | "Events"
  | "Product Placement";

type ServiceSlug = "events" | "brand-ambassadors" | "product-placement";

/** A single rendered block of an article body. `html` blocks allow inline tags. */
export type ArticleBlock =
  | { type: "p"; html: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | ArticleTableBlock
  | ArticleFigureBlock;

/**
 * An owned photograph in the article body, authored as a markdown image on
 * its own line. `src` is a path under `/images/` in `public/`. `width` and
 * `height` are the file's intrinsic pixels. Raw HTML images are not accepted.
 */
export type ArticleFigureBlock = {
  type: "figure";
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
};

/**
 * A real data table. Authored as a GitHub-flavoured markdown pipe table in the
 * MDX source and rendered as semantic <table> markup — never an image, and
 * never raw HTML in the body (the publisher rejects that outright).
 *
 * `columns` are the header cells, `rows` the body cells, both already
 * converted to inline HTML so links and bold survive. `align` is per column,
 * taken from the markdown separator row.
 */
export type ArticleTableBlock = {
  type: "table";
  /** Optional <caption>, authored as a "Table: ..." line above the table. */
  caption?: string;
  columns: string[];
  rows: string[][];
  align?: ("left" | "center" | "right")[];
};

export type Post = {
  slug: string;
  /**
   * Optional hub slug from frontmatter. A known topic overrides the mapping
   * in `insight-topics.ts`. An unknown or missing value is ignored: the
   * article still appears on /insights, and a later publish does not need a
   * mapping edit to build.
   */
  topic?: string;
  title: string;
  /** Optional SEO title; page title falls back to title. */
  metaTitle?: string;
  /** Optional SEO description; meta description falls back to excerpt. */
  metaDescription?: string;
  /** SEO planning fields used by file-based blog posts. */
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  category: PostCategory;
  /** Which service pages should surface this post under "Related insights". */
  services: ServiceSlug[];
  excerpt: string;
  /**
   * Optional 40–70 word answer rendered under the byline and copied into
   * Article JSON-LD as `abstract`. It is not an FAQ.
   */
  shortAnswer?: string;
  date: string;
  /** Optional revision date from frontmatter. Sitemap lastmod prefers this. */
  dateModified?: string;
  readingTime: string;
  /**
   * Byline name. Omitted, blank, or the company name resolves to Shane Michelon.
   * Any other frontmatter name overrides that default.
   */
  author?: string;
  /** Per-article social image; falls back to the site default. */
  ogImage?: string;
  /**
   * "owned" = our own activation photography; "licensed" (default) = a
   * third-party photo that needs a source and licence URL. This drives both
   * the credit line and the publisher's provenance gate, because the two
   * cases have genuinely different obligations.
   */
  imageRights?: "owned" | "licensed";
  /** Licensed/owned editorial photograph and visible attribution. */
  image?: string;
  imageAlt?: string;
  /** Intrinsic pixels of `image`, read from the file. */
  imageWidth?: number;
  imageHeight?: number;
  imageCredit?: string;
  imageSource?: string;
  imageLicense?: string;
  /** Optional explicit cover-art scene; otherwise inferred from slug/category. */
  art?: string;
  /** The service page the closing CTA points at. */
  ctaService: ServiceSlug;
  /**
   * Optional visible FAQ. The same items are rendered on the page and emitted
   * as FAQPage JSON-LD. `answer` may contain markdown links.
   */
  faq?: ArticleFaq[];
  /** Full article body. */
  body: ArticleBlock[];
};

const AUTHOR = resolveArticleAuthor().name;

/** Estimate reading time from an article body (~225 wpm). */
export function estimateReadingTime(body: ArticleBlock[]): string {
  const text = body
    .map((b) => {
      if (b.type === "p") return b.html;
      if (b.type === "h2" || b.type === "h3") return b.text;
      // Tables count toward reading time too — a dense comparison table is
      // often the slowest part of an article to actually read.
      if (b.type === "table") {
        return [b.caption ?? "", ...b.columns, ...b.rows.flat()].join(" ");
      }
      if (b.type === "figure") return [b.alt, b.caption ?? ""].join(" ");
      return b.items.join(" ");
    })
    .join(" ")
    .replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 225))} min read`;
}

// -- Article 1 - SOS Consultants Nola campaign (Brand Ambassadors) ----------
const sosInsightBody: ArticleBlock[] = [
  {
    type: "p",
    html: "SOS Consultants Nola had the exact problem most local service businesses face around campus: students needed the service, but the brand had to reach them at the right moment, in the right neighborhood, with enough repetition to turn awareness into actual inquiries. For a New Orleans leasing agency, that meant connecting with students when housing decisions were live, social calendars were full, and attention was split between class, events, friends, and feeds. A standard ad campaign could put a flyer in front of students. The stronger play was to make SOS visible both in person and online, using the same creative system across a real campus moment and targeted Meta ads.",
  },
  {
    type: "p",
    html: "The package was intentionally compact: a $2,500 campaign spanning two shows, an on-site activation at the show, and a round of ambassador posts. The posts used dedicated flyer and video creative, and that same creative was then run as localized paid advertising on Meta. That mattered because the campaign did not ask students to process three different messages. They saw the same leasing offer from campus ambassadors, around a live social event, and again in their feeds afterward. The result was a campaign that behaved less like a one-off promotion and more like a coordinated local demand engine.",
  },
  { type: "h2", text: "The strategy: combine trusted student distribution with localized paid media" },
  {
    type: "p",
    html: "<a href=\"/services/brand-ambassadors\">Ambassador posts</a> gave SOS a peer-to-peer entry point. Instead of relying only on brand-owned ads, the campaign started with students who could place the message inside real campus social circles. For a leasing agency, that trust layer is important. Students are not just buying a drink or downloading an app; they are deciding where to live, who to call, and which local operators feel legitimate. A flyer or video posted by a student ambassador helps make the brand familiar before the paid ad ever appears. For brands planning a similar ambassador brief, the <a href=\"https://www.law.cornell.edu/cfr/text/16/255.5\">FTC guidance on disclosing paid brand relationships</a> is a compliance reference, not independent verification of the campaign results reported here.",
  },
  {
    type: "p",
    html: "The live-event component added physical context. Across the two shows, SOS was attached to moments students were already choosing to attend. The activation gave the campaign a real-world presence: not just a logo in a feed, but a local leasing partner showing up where the student audience was already gathered. That kind of environment makes the ad spend more efficient because students have already seen the name in a social setting. When the Meta ad appears later, it is not the first touch; it is the reminder.",
  },
  { type: "h2", text: "Why the same creative ran across ambassadors and Meta" },
  {
    type: "p",
    html: "The most important execution choice was keeping the flyer and video creative consistent. Too many local campaigns split the message: one version for ambassadors, another for events, and a third for ads. SOS avoided that. The dedicated creative from the ambassador round became the same creative used for paid Meta placement, which let the campaign build frequency without confusing the audience. Students could recognize the same offer and the same brand identity whether they saw it from a friend, at the show, or in an Instagram placement.",
  },
  {
    type: "p",
    html: "The paid media layer was localized to campus, which kept the budget focused. For a New Orleans leasing agency, broad reach would have wasted money on people outside the decision zone. The campaign did not need everyone in the city. It needed students near the relevant schools, in the right age and interest environment, who were likely to be thinking about housing or responding to student-life content. Localized targeting turned the ambassador creative into a performance channel instead of treating social posts as a vanity deliverable.",
  },
  { type: "h2", text: "The result: 11x return on ad spend" },
  {
    type: "p",
    html: "From a total package spend of $2,500, SOS Consultants Nola achieved an 11x return on ad spend. The number is the headline, but the mechanism is the lesson: the return came from stacking channels that reinforced each other. The ambassador posts created familiarity. The shows created real-world context. The activation made the brand tangible. The Meta ads repeated the same flyer and video creative to the same local student market. Each piece made the next one work harder.",
  },
  {
    type: "p",
    html: "For local businesses trying to reach college students, this is the model we want to repeat. You do not need a massive national budget to create real movement on campus. You need the right audience, a student-trusted distribution layer, a reason for the brand to appear in the real world, and paid media targeted tightly enough that every dollar stays close to the students who can act. SOS Consultants Nola proved that a lean, coordinated campus package can produce performance-level returns when ambassadors, events, and ads are treated as one system.",
  },
  {
    type: "p",
    html: 'If your brand needs local student demand, whether that means leasing inquiries, product trial, app downloads, retail visits, or event attendance, the takeaway is simple: do not separate campus ambassadors from paid media. Use ambassadors to create trust, use events to create context, and use localized Meta ads to turn the same creative into measurable conversion. <a href="/contact">Tell us the campus and the goal</a>, and we can build the same kind of integrated package around your market.',
  },
];

// -- Article 2 - NUTRL Night School Tour campaign (Product Placement) ----------
const nutrlInsightBody: ArticleBlock[] = [
  {
    type: "p",
    html: "NÜTRL came into the Night School Tour with a clear product-placement opportunity: do more than place a logo on a flyer. The brand had a chance to become part of the actual college-event economy: the venues stocking the product, the local organizations helping host the nights, the ambassadors pushing the story, and the students seeing the same name repeatedly across the tour. That is the difference between sponsorship as signage and sponsorship as distribution.",
  },
  {
    type: "p",
    html: "The tour gave NÜTRL a high-intent environment. Night School is built around live college markets, nightlife venues, student organizations, and ambassador promotion, which meant the brand could show up where students were already making weekend plans. As presenting sponsor, NÜTRL did not need to interrupt the audience. It could attach itself to the night students were already choosing, then extend that presence through venues, partner organizations, social content, and ambassador posts.",
  },
  { type: "h2", text: "The strategy: turn sponsorship into local product movement" },
  {
    type: "p",
    html: "The strongest part of the campaign was that it connected brand visibility to actual case movement. Across the tour, venues purchased 350 cases connected to the sponsorship. Another 75 cases went to local organizations that partnered on the tour, putting NÜTRL directly into the hands of the groups helping create the event energy. That combination mattered. Venue buys gave the product a retail-style presence inside the nightlife environment; organization cases put the product closer to the student leaders and social circles driving turnout.",
  },
  {
    type: "p",
    html: "This is exactly what <a href=\"/services#product-placement\">product placement should do</a> in college marketing. The product cannot just appear in a recap photo after the fact. It has to be present in the room, attached to the hosts, seen by the crowd, and reinforced by the students who have real distribution power on campus. Night School gave NÜTRL that structure: a live event series with existing attention, local partners with social credibility, and ambassadors capable of pushing the same message before and after each stop.",
  },
  { type: "h2", text: "Why presenting sponsor status mattered" },
  {
    type: "p",
    html: "Presenting sponsor status gave NÜTRL ownership of the tour narrative. Instead of being one of many brands around the edges, the brand sat at the center of the Night School experience. That positioning created a cleaner story for venues, student partners, and ambassadors to repeat: NÜTRL was not simply sampling at a party; NÜTRL was powering the tour. For a beverage brand, that distinction matters because students remember who made the night feel bigger.",
  },
  {
    type: "p",
    html: "The social layer extended that ownership beyond the room. Across tour socials and ambassador posts, the campaign received roughly 5 million social insights. That reach was not isolated from the event footprint; it was built from the same ecosystem. Students saw the brand in content about the shows, through ambassador posts, through partner organizations, and through the venues where the product was actually being moved. The result was a campaign where the online attention and offline product movement supported each other instead of living in separate reports. For future alcohol campaigns, review the <a href=\"https://www.ttb.gov/public-information/industry-circulars/ttb-industry-circular-2024-1\">TTB guidance on alcohol advertising in social media</a> with counsel; it addresses advertising requirements, not verification of the results in this case study.",
  },
  { type: "h2", text: "The result: product placement with measurable media value" },
  {
    type: "p",
    html: "The campaign produced 425 total cases across venue purchases and local organization partner cases. It also generated about 5 million social insights across owned tour channels, ambassador posts, and partner promotion. Based on that visibility, the campaign created an estimated $175,000 in paid media value, before counting the on-premise product movement, venue relationships, or student organization distribution.",
  },
  {
    type: "p",
    html: "For brands evaluating college sponsorships, this is the key lesson: the best event partnerships are not only awareness plays. They are distribution systems. A tour like Night School can create demand with students, give venues a reason to buy, give organizations a reason to participate, and give ambassadors a real story to post. NÜTRL's placement worked because the product was tied to every layer of the campaign: the show, the social content, the venue relationship, and the campus partner network.",
  },
  {
    type: "p",
    html: 'If your brand wants college product placement that reaches beyond a logo, the model is clear: own the event moment, put product into the partner network, and let campus ambassadors turn that placement into social proof. <a href="/contact">Tell us the markets you want</a>, and we can build the right Night School or campus-event package around your launch.',
  },
];

// ── Article 3 - Welcome week (Events) ────────────────────────────────────────
const welcomeWeekBody: ArticleBlock[] = [
  {
    type: "p",
    html: "Ask anyone who markets to college students where the leverage is, and the honest answer is a window most brands sleep through. The first two weeks of each semester - welcome week, syllabus week, whatever a given campus calls it - are when the entire social and behavioral map of the year gets drawn.",
  },
  {
    type: "p",
    html: "A brand that shows up authentically in that window doesn't just buy attention; it buys a place in habits that hold for months. We build our whole events calendar around this, and it's the single most repeatable edge we hand to brands. Teams comparing <a href=\"/insights/college-marketing-agency\">college marketing agencies</a> can use that window as a first filter.",
  },
  { type: "h2", text: "The first two weeks set the whole year" },
  {
    type: "p",
    html: "At the start of a semester, students are deciding almost everything at once: which friend groups they'll run with, which spots they'll frequent, which routines and loyalties will define the next several months. Move-in, the org fair, the first parties, the first trip to the store to stock a dorm or apartment - it all happens in a compressed, high-stakes stretch where nothing is settled yet.",
  },
  {
    type: "p",
    html: "Openness is at its absolute peak. New students especially are actively looking for what to adopt, and returning students are resetting their defaults after a summer away. That is also when <a href=\"/insights/campus-recruiting-marketing\">college recruitment advertising</a> has to land, because the same students are choosing which brands and which opportunities to take seriously.",
  },
  { type: "h3", text: "Habits that form before October" },
  {
    type: "p",
    html: "A brand that lands authentically in that moment buys mindshare that a mid-semester push simply can't reach, because by October those decisions are already made. The energy drink someone grabs during their first week becomes the one they keep in the fridge.",
  },
  {
    type: "p",
    html: "The seltzer handed to them at the first big show becomes the one they ask for at the next party. Habits formed under that much social pressure are sticky in a way that a random Tuesday in the middle of the term will never replicate.",
  },
  {
    type: "p",
    html: "And here's the part most brands miss: this isn't a once-a-year event. Both fall and spring open with a <a href=\"/insights/college-welcome-bag-inserts\">welcome-week window</a>, which makes it a <strong>one-to-two-times-per-school-year</strong> opportunity to plant that first impression. Miss the fall, and there's a second front door in January.",
  },
  { type: "h2", text: "The cost of showing up late" },
  {
    type: "p",
    html: "The flip side of all that leverage is what happens when a brand waits. A campaign that launches in week seven is fighting uphill against loyalties that have already hardened - it has to <em>displace</em> a habit instead of forming one, which is far more expensive and far less certain.",
  },
  {
    type: "p",
    html: "Mid-semester spend isn't wasted, but it's working against the calendar rather than with it. The brands that win a campus almost always got there first, in the window when students were still deciding who to let in. Timing isn't a detail here; it's most of the strategy.",
  },
  {
    type: "p",
    html: "Brands that already have a partner and need a cleaner handoff can follow <a href=\"/insights/switching-campus-marketing-agencies\">switching campus marketing agencies and the agency transition process</a> before the next welcome week starts.",
  },
  { type: "h2", text: "Why events beat ads in this window" },
  {
    type: "p",
    html: "A feed impression during syllabus week competes with a thousand others and is forgotten in seconds. An in-person moment during the same window does something a screen can't: it attaches a brand to a real memory, in a high-energy, high-openness setting, surrounded by the exact peers whose opinions students are calibrating against.",
  },
  {
    type: "p",
    html: "That's presence and authenticity over raw reach - and it's why experiential integration outperforms media spend precisely when students are most impressionable. You're not renting eyeballs; you're becoming part of the story of someone's first week.",
  },
  {
    type: "p",
    html: "Picture the two versions side by side. In one, a student scrolls past a video ad for a drink between classes and forgets it before they've unlocked the next app. In the other, that same student is handed the same drink at a packed welcome-week show, tries it while the headliner is on, sees their friends holding it too, and posts the moment themselves.",
  },
  {
    type: "p",
    html: "Only one of those creates an association strong enough to survive to the checkout line. The medium isn't a nice-to-have - it's the entire difference between reach and recall. A published campus-night example is the <a href=\"/work/beatbox-austin-takeover-camp-on-west\">BeatBox Austin takeover at CAMP on West</a>, where 246 BeatBox items sold in one night.",
  },
  { type: "h2", text: "Our proof: the Night School Tour" },
  {
    type: "p",
    html: "This isn't theory for us. The <strong>Night School Tour</strong> is our flagship welcome-week and syllabus-week concert series - an owned, ever-growing network of shows that run one to two times per school year across our campus markets.",
  },
  {
    type: "p",
    html: "It's infrastructure brands can plug into on day one, not a program we'd have to build from scratch for each campaign. The stages, the talent, the campus relationships, and the crowd are already there.",
  },
  {
    type: "p",
    html: `That network is real and it's sizeable. Across our footprint we work with roughly ${getStat("campuses")} campus markets and a student-facing reach in the range of ${getStat("studentsReached")} - the kind of scale that turns a single welcome-week window into a coordinated, multi-market moment rather than a one-off activation.`,
  },
  {
    type: "p",
    html: "One presenting-sponsor write-up is the <a href=\"/work/nutrl-night-school-tour-product-placement\">NÜTRL Night School Tour product placement</a> case study: 350 venue case buys, 75 partner organization cases, roughly 5M social insights, and an estimated $175,000 in paid media value.",
  },
  { type: "h2", text: "The structural advantage: who's behind us" },
  {
    type: "p",
    html: "There's a reason we can promise owned infrastructure instead of a pitch deck. Collegiate Agency is backed by the national Gen-Z events company behind the Night School Tour - the team at ZMM Events - which means real, tested expertise in amplifying brands through live college events. Production, talent booking, and on-the-ground campus relationships are already in place and already running.",
  },
  {
    type: "p",
    html: "That's the difference between us and a generic marketing agency. A typical agency approaches a campus activation as a project to assemble from scratch: find a venue, pull permits, book talent, hope a crowd materializes, and absorb the risk if it doesn't. We start from the opposite end.",
  },
  { type: "h3", text: "Owned shows change where the budget goes" },
  {
    type: "p",
    html: "The show already exists, the students already come, and the brand is stepping into a moment with its own gravity rather than manufacturing one. When the events are owned, the brand's dollars go into <em>integration</em> - being part of the night - instead of into praying the night happens at all.",
  },
  {
    type: "p",
    html: "It also means the authenticity is built in. Because these are genuine campus events students already care about, a brand's presence reads as part of the experience rather than an interruption of it. That's the hardest thing to fake in college marketing, and it's the thing owned infrastructure gives you for free.",
  },
  {
    type: "p",
    html: "There's a compounding effect worth naming, too. When a brand shows up at the same welcome-week series semester after semester, students start to expect it - the association stops being a campaign and becomes part of how they remember the event itself. That kind of continuity is only possible when the events are a standing network rather than a one-time booking, and it's a large part of why plugging into existing infrastructure beats building a bespoke activation that vanishes the moment the campaign budget does.",
  },
  { type: "h2", text: "How a brand plugs in" },
  {
    type: "p",
    html: "Once you're inside a welcome-week show, the ways to integrate are concrete and stack on top of each other. If ambassadors or creators post about those integrations, include the <a href=\"https://www.law.cornell.edu/cfr/text/16/255.5\">FTC disclosure guidance for paid or gifted posts</a> in the brief so a familiar campus voice does not obscure the brand relationship. Brands staffing <a href=\"/insights/college-brand-ambassador-program\">ambassador programs for college students</a> can put that disclosure in the same brief as the show plan.",
  },
  {
    type: "ul",
    items: [
      "<strong>Product sampling</strong> - put the product in students' hands at the exact moment they're forming semester habits, where trial converts to routine.",
      "<strong>Stage and branding moments</strong> - visible, high-energy association with the show itself, tied to the peak of the night rather than the margins of a feed.",
      "<strong>Ambassador-run activations</strong> - our vetted campus ambassadors work the event, turning a logo into real conversations and hands-on trial.",
      "<strong>Content capture</strong> - with athletes and influencers already in attendance, the night produces authentic, reusable content that keeps working long after the lights come up.",
    ],
  },
  { type: "h2", text: "Claim the window before it fills" },
  {
    type: "p",
    html: "Welcome week is the highest-leverage moment on the campus calendar, it comes around only once or twice a year per school, and the inventory for any given market is finite. The brands that win it are the ones that decide early. If reaching students where their year actually takes shape is on your list, the move is to claim a welcome-week window before the markets you care about are spoken for.",
  },
  {
    type: "p",
    html: "Planning notes for <a href=\"/insights/college-marketing-strategy\">college marketing strategies</a> and a <a href=\"/insights/campus-product-launch\">campus brand rollout</a> sit on those guides. Chapter programs that need <a href=\"/insights/greek-life-marketing-agency\">sorority PR</a> can use that guide before the first welcome-week night.",
  },
  {
    type: "p",
    html: 'Explore how brands sponsor our shows on the <a href="/services/events">events page</a> and browse the live sponsorship directory there - or <a href="/contact">tell us which markets you want</a> and we\'ll help you lock a window before it\'s gone.',
  },
];

const legacyPosts: Post[] = [
  {
    slug: "sos-consultants-nola-campus-leasing-ambassadors",
    title: "How SOS Consultants Nola used campus ambassadors and localized ads to drive 11x ROAS",
    metaTitle: "SOS Consultants Nola Campus Ambassador Case Study | Collegiate Agency",
    metaDescription:
      "A New Orleans leasing agency case study: two shows, an on-site activation, ambassador posts, localized Meta ads, and 11x return on ad spend from a $2,500 package.",
    category: "Brand Ambassadors",
    services: ["brand-ambassadors", "events"],
    excerpt:
      "A New Orleans leasing agency used two shows, an on-site activation, ambassador posts, and localized Meta ads to turn a $2,500 campus package into 11x ROAS.",
    date: "2026-08-03",
    author: AUTHOR,
    ctaService: "brand-ambassadors",
    body: sosInsightBody,
    readingTime: estimateReadingTime(sosInsightBody),
  },
  {
    slug: "nutrl-night-school-tour-product-placement",
    title: "How NÜTRL turned Night School Tour product placement into 425 cases and 5M social insights",
    metaTitle: "NÜTRL Night School Tour Product Placement Case Study | Collegiate Agency",
    metaDescription:
      "A product-placement case study on NÜTRL as presenting sponsor of the Night School Tour, including 425 total cases, 5M social insights, and $175,000 in estimated paid media value.",
    category: "Product Placement",
    services: ["product-placement", "events", "brand-ambassadors"],
    excerpt:
      "NÜTRL became presenting sponsor of Night School Tour and turned the placement into 350 venue case buys, 75 partner organization cases, and roughly 5M social insights.",
    date: "2026-08-02",
    author: AUTHOR,
    ctaService: "product-placement",
    body: nutrlInsightBody,
    readingTime: estimateReadingTime(nutrlInsightBody),
  },
  {
    slug: "why-welcome-week-is-the-highest-leverage-moment-on-campus",
    title: "Why welcome week is the highest-leverage moment on campus",
    category: "Events",
    services: ["events", "brand-ambassadors"],
    excerpt:
      "The first two weeks of each semester decide the whole year. Why in-person beats ads in that window - and how brands plug into our Night School Tour network.",
    date: "2026-05-20",
    dateModified: "2026-12-24",
    author: AUTHOR,
    ctaService: "events",
    body: welcomeWeekBody,
    readingTime: estimateReadingTime(welcomeWeekBody),
  },
];

const filePosts = loadMdxPosts().map((post) => ({
  ...post,
  readingTime: post.readingTime || estimateReadingTime(post.body),
}));

/**
 * These write-ups are the same campaigns as the /work case studies. /work is
 * the canonical URL; the /insights copies are permanently redirected and are
 * not listed as articles.
 */
export const CASE_STUDIES_CANONICAL_ON_WORK = [
  "sos-consultants-nola-campus-leasing-ambassadors",
  "nutrl-night-school-tour-product-placement",
] as const;

const canonicalOnWork = new Set<string>(CASE_STUDIES_CANONICAL_ON_WORK);

export const posts: Post[] = [...filePosts, ...legacyPosts]
  .filter((post) => !canonicalOnWork.has(post.slug))
  .map((post) => ({ ...post, author: resolveArticleAuthor(post.author).name }));

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

/** Posts relevant to a given service, for the "Related insights" section. */
export function postsForService(service: ServiceSlug, limit = 3): Post[] {
  return posts.filter((p) => p.services.includes(service)).slice(0, limit);
}

export type CaseStudy = {
  slug: string;
  brand: string;
  type: "Events" | "Brand Ambassadors" | "Product Placement";
  headline: string;
  /**
   * Big metric-forward stat. Omit both fields when the study has no sourced
   * figure. Do not fill the slot with an illustrative number.
   */
  stat?: string;
  statLabel?: string;
  /** Secondary metric callouts. */
  metrics: { value: string; label: string }[];
  /** Optional tiny-print explanation for metric methodology. */
  metricFootnote?: string;
  challenge: string;
  approach: string;
  results: string;
  /** True when the numbers are an illustrative example, not a verified client result. */
  sample?: boolean;
  /** Publish date of the write-up, when one already exists in this file. */
  date?: string;
  /** Revision date. Sitemap lastmod prefers this over `date`. */
  dateModified?: string;
  /** Optional SEO title. The work page falls back to `${brand} case study`. */
  metaTitle?: string;
  /** Optional SEO description. The work page falls back to the generated summary. */
  metaDescription?: string;
  /** Public sources for the factual program description (industry references). */
  sources?: { label: string; url: string }[];
  /**
   * Card artwork. `image` is a real activation photo; otherwise `cover` names
   * an illustrated scene. Set here rather than per page so the homepage, the
   * work index and the detail page can never drift apart.
   */
  cover?: "apartment" | "bolt" | "chart";
  image?: string;
  imageAlt?: string;
  /** Campus or cities shown on the /work card. Public facts only. */
  campuses?: string;
  /** Brands for Article.about when more than one brand is named. Falls back to [brand]. */
  aboutBrands?: string[];
  /** Optional long-form case-study article rendered on the work detail page. */
  article?: ArticleBlock[];
};

/**
 * INDUSTRY REFERENCE examples - real, well-known brand programs that show each of
 * the three tactics working on campus. These are NOT Collegiate Agency
 * campaigns; they're public industry references. The `sample` flag renders an
 * "Industry example" label. Program descriptions stay factual. Metric figures
 * are omitted unless a sourced number already exists in this file. Replace with
 * client-approved case studies as they land.
 */
const sosConsultantsArticle: ArticleBlock[] = [
  {
    type: "p",
    html: "SOS Consultants Nola had the exact problem most local service businesses face around campus: students needed the service, but the brand had to reach them at the right moment, in the right neighborhood, with enough repetition to turn awareness into actual inquiries. For a New Orleans leasing agency, that meant connecting with students when housing decisions were live, social calendars were full, and attention was split between class, events, friends, and feeds. A standard ad campaign could put a flyer in front of students. The stronger play was to make SOS visible both in person and online, using the same creative system across a real campus moment and targeted Meta ads.",
  },
  {
    type: "p",
    html: "The package was intentionally compact: a $2,500 campaign spanning two shows, an on-site activation at the show, and a round of ambassador posts. The posts used dedicated flyer and video creative, and that same creative was then run as localized paid advertising on Meta. That mattered because the campaign did not ask students to process three different messages. They saw the same leasing offer from campus ambassadors, around a live social event, and again in their feeds afterward. The result was a campaign that behaved less like a one-off promotion and more like a coordinated local demand engine.",
  },
  { type: "h2", text: "The strategy: combine trusted student distribution with localized paid media" },
  {
    type: "p",
    html: "<a href=\"/services/brand-ambassadors\">Ambassador posts</a> gave SOS a peer-to-peer entry point. Instead of relying only on brand-owned ads, the campaign started with students who could place the message inside real campus social circles. For a leasing agency, that trust layer is important. Students are not just buying a drink or downloading an app; they are deciding where to live, who to call, and which local operators feel legitimate. A flyer or video posted by a student ambassador helps make the brand familiar before the paid ad ever appears. For brands planning a similar ambassador brief, the <a href=\"https://www.law.cornell.edu/cfr/text/16/255.5\">FTC guidance on disclosing paid brand relationships</a> is a compliance reference, not independent verification of the campaign results reported here.",
  },
  {
    type: "p",
    html: "The live-event component added physical context. Across the two shows, SOS was attached to moments students were already choosing to attend. The activation gave the campaign a real-world presence: not just a logo in a feed, but a local leasing partner showing up where the student audience was already gathered. That kind of environment makes the ad spend more efficient because students have already seen the name in a social setting. When the Meta ad appears later, it is not the first touch; it is the reminder.",
  },
  { type: "h2", text: "Why the same creative ran across ambassadors and Meta" },
  {
    type: "p",
    html: "The most important execution choice was keeping the flyer and video creative consistent. Too many local campaigns split the message: one version for ambassadors, another for events, and a third for ads. SOS avoided that. The dedicated creative from the ambassador round became the same creative used for paid Meta placement, which let the campaign build frequency without confusing the audience. Students could recognize the same offer and the same brand identity whether they saw it from a friend, at the show, or in an Instagram placement.",
  },
  {
    type: "p",
    html: "The paid media layer was localized to campus, which kept the budget focused. For a New Orleans leasing agency, broad reach would have wasted money on people outside the decision zone. The campaign did not need everyone in the city. It needed students near the relevant schools, in the right age and interest environment, who were likely to be thinking about housing or responding to student-life content. Localized targeting turned the ambassador creative into a performance channel instead of treating social posts as a vanity deliverable.",
  },
  { type: "h2", text: "The result: 11x return on ad spend" },
  {
    type: "p",
    html: "From a total package spend of $2,500, SOS Consultants Nola achieved an 11x return on ad spend. The number is the headline, but the mechanism is the lesson: the return came from stacking channels that reinforced each other. The ambassador posts created familiarity. The shows created real-world context. The activation made the brand tangible. The Meta ads repeated the same flyer and video creative to the same local student market. Each piece made the next one work harder.",
  },
  {
    type: "p",
    html: "For local businesses trying to reach college students, this is the model we want to repeat. You do not need a massive national budget to create real movement on campus. You need the right audience, a student-trusted distribution layer, a reason for the brand to appear in the real world, and paid media targeted tightly enough that every dollar stays close to the students who can act. SOS Consultants Nola proved that a lean, coordinated campus package can produce performance-level returns when ambassadors, events, and ads are treated as one system. The same market is written up as <a href=\"/campus-marketing/new-orleans\">New Orleans campus marketing</a>.",
  },
  {
    type: "p",
    html: 'Brands staffing <a href="/insights/college-brand-ambassador-program">ambassador programs for college students</a> can use this leasing campaign as a local example. Teams comparing <a href="/insights/college-marketing-agency">college marketing agencies</a> can check whether the partner can run <a href="/services/brand-ambassadors">campus brand ambassador services</a> with the same creative on campus and in paid social.',
  },
  {
    type: "p",
    html: 'If your brand needs local student demand - whether that means leasing inquiries, product trial, app downloads, retail visits, or event attendance - the takeaway is simple: do not separate campus ambassadors from paid media. Use ambassadors to create trust, use events to create context, and use localized Meta ads to turn the same creative into measurable conversion. <a href="/contact">Tell us the campus and the goal</a>, and we can build the same kind of integrated package around your market.',
  },
];


const nutrlNightSchoolArticle: ArticleBlock[] = [
  {
    type: "p",
    html: "NÜTRL came into the Night School Tour with a clear product-placement opportunity: do more than place a logo on a flyer. The brand had a chance to become part of the actual college-event economy - the venues stocking the product, the local organizations helping host the nights, the ambassadors pushing the story, and the students seeing the same name repeatedly across the tour. That is the difference between sponsorship as signage and sponsorship as distribution.",
  },
  {
    type: "p",
    html: "The tour gave NÜTRL a high-intent environment. Night School is built around live college markets, nightlife venues, student organizations, and ambassador promotion, which meant the brand could show up where students were already making weekend plans. As presenting sponsor, NÜTRL did not need to interrupt the audience. It could attach itself to the night students were already choosing, then extend that presence through venues, partner organizations, social content, and ambassador posts.",
  },
  { type: "h2", text: "The strategy: turn sponsorship into local product movement" },
  {
    type: "p",
    html: "The strongest part of the campaign was that it connected brand visibility to actual case movement. Across the tour, venues purchased 350 cases connected to the sponsorship. Another 75 cases went to local organizations that partnered on the tour, putting NÜTRL directly into the hands of the groups helping create the event energy. That combination mattered. Venue buys gave the product a retail-style presence inside the nightlife environment; organization cases put the product closer to the student leaders and social circles driving turnout.",
  },
  {
    type: "p",
    html: "This is exactly what <a href=\"/services/product-placement\">product placement should do</a> in college marketing. The product cannot just appear in a recap photo after the fact. It has to be present in the room, attached to the hosts, seen by the crowd, and reinforced by the students who have real distribution power on campus. Night School gave NÜTRL that structure: a live event series with existing attention, local partners with social credibility, and ambassadors capable of pushing the same message before and after each stop.",
  },
  { type: "h2", text: "Why presenting sponsor status mattered" },
  {
    type: "p",
    html: "Presenting sponsor status gave NÜTRL ownership of the tour narrative. Instead of being one of many brands around the edges, the brand sat at the center of the Night School experience. That positioning created a cleaner story for venues, student partners, and ambassadors to repeat: NÜTRL was not simply sampling at a party; NÜTRL was powering the tour. For a beverage brand, that distinction matters because students remember who made the night feel bigger.",
  },
  {
    type: "p",
    html: "The social layer extended that ownership beyond the room. Across tour socials and ambassador posts, the campaign received roughly 5 million social insights. That reach was not isolated from the event footprint; it was built from the same ecosystem. Students saw the brand in content about the shows, through ambassador posts, through partner organizations, and through the venues where the product was actually being moved. The result was a campaign where the online attention and offline product movement supported each other instead of living in separate reports. For future alcohol campaigns, review the <a href=\"https://www.ttb.gov/public-information/industry-circulars/ttb-industry-circular-2024-1\">TTB guidance on alcohol advertising in social media</a> with counsel; it addresses advertising requirements, not verification of the results in this case study.",
  },
  { type: "h2", text: "The result: product placement with measurable media value" },
  {
    type: "p",
    html: "The campaign produced 425 total cases across venue purchases and local organization partner cases. It also generated about 5 million social insights across owned tour channels, ambassador posts, and partner promotion. Based on that visibility, the campaign created an estimated $175,000 in paid media value, before counting the on-premise product movement, venue relationships, or student organization distribution.",
  },
  {
    type: "p",
    html: "For brands evaluating college sponsorships, this is the key lesson: the best event partnerships are not only awareness plays. They are distribution systems. A tour like Night School can create demand with students, give venues a reason to buy, give organizations a reason to participate, and give ambassadors a real story to post. NÜTRL’s placement worked because the product was tied to every layer of the campaign: the show, the social content, the venue relationship, and the campus partner network.",
  },
  {
    type: "p",
    html: 'A later presenting-sponsor run is written up as the <a href="/work/night-school-tour-fall-2026-nutrl-beatbox">Fall 2026 Night School Tour</a>. Brands planning a <a href="/insights/campus-product-launch">campus brand rollout</a> or <a href="/insights/college-sports-marketing-agency">college sports event marketing</a> can use those guides, and teams comparing a <a href="/insights/college-marketing-agency">college marketing agency</a> can start with that hiring checklist.',
  },
  {
    type: "p",
    html: 'If your brand wants college product placement that reaches beyond a logo, the model is clear: own the event moment, put product into the partner network, and let campus ambassadors turn that placement into social proof. <a href="/contact">Tell us the markets you want</a>, and we can build the right Night School or campus-event package around your launch.',
  },
];

/**
 * Homepage cards, in the order src/app/page.tsx renders them.
 * Shane Michelon on Dec 13, 2026: do not change the homepage, so this list
 * stays SOS Consultants Nola, the Celsius industry example, and the original
 * NÜTRL write-up. /work uses workCaseStudies(). Every live URL is in
 * allCaseStudies.
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: "sos-consultants-nola-campus-leasing-ambassadors",
    date: "2026-08-03",
    dateModified: "2026-12-24",
    cover: "apartment",
    imageAlt: "Illustration of an apartment block with units filling up and a LEASED sign",
    brand: "SOS Consultants Nola",
    type: "Brand Ambassadors",
    headline: "SOS Consultants Nola: campus ambassadors & 11x ROAS",
    stat: "11x",
    statLabel: "return on ad spend",
    metrics: [
      { value: "$2.5K", label: "total package" },
      { value: "2", label: "shows" },
      { value: "1", label: "ambassador post round" },
    ],
    challenge:
      "SOS Consultants Nola needed to reach New Orleans students with a leasing message that felt local, trusted, and timely - not like a generic housing ad competing blindly in the feed.",
    approach:
      "Collegiate Agency packaged two shows, an on-site activation, ambassador flyer/video posts, and localized Meta ads using the same creative so students saw one consistent message across campus, events, and social.",
    results:
      "The integrated campaign turned a $2,500 package into an 11x return on ad spend by combining trusted student distribution, real-world event presence, and campus-local paid media.",
    article: sosConsultantsArticle,
  },
  {
    slug: "celsius-campus-sampling",
    cover: "bolt",
    imageAlt: "Illustration of a lightning bolt with energy rings",
    brand: "Celsius",
    type: "Events",
    headline: "Campus sampling that built an energy-drink challenger",
    sample: true,
    metrics: [],
    challenge:
      "Celsius was outspent many times over by the energy-drink giants. It couldn't win on ad budget - so it had to win on the ground, in front of students.",
    approach:
      "Through its CELSIUS University program the brand ran relentless campus sampling - gym takeovers, game-day activations, and dorm drops - putting cold cans in students' hands and converting first trial into habit at nearby retail.",
    results:
      "On-campus sampling turned free trials into repeat buyers and helped power Celsius into the top tier of US energy drinks - a textbook case that experiential activation beats impressions with a student audience.",
    sources: [
      { label: "Celsius Marketing Strategy - Latterly", url: "https://www.latterly.org/celsius-marketing-strategy/" },
      { label: "CELSIUS campus roster - Learfield", url: "https://www.learfield.com/2023/08/celsius-adds-5-new-colleges-to-its-roster-fueling-students-and-athletes-with-essential-energy/" },
    ],
  },
  {
    slug: "nutrl-night-school-tour-product-placement",
    date: "2026-08-02",
    dateModified: "2026-12-24",
    metaTitle: "NÜTRL Product Placement for Brands",
    metaDescription:
      "Brands hire Collegiate Agency for product placement. NÜTRL was presenting sponsor of the Night School Tour: 425 cases and roughly 5M social insights.",
    image: "/images/work/nutrl-can-activation.jpg",
    imageAlt: "Staffer holding a NUTRL can at the branded NUTRL bar cart",
    brand: "NÜTRL",
    type: "Product Placement",
    headline: "NÜTRL Night School Tour: 425 cases, 5M social insights",
    stat: "425",
    statLabel: "total cases moved",
    metrics: [
      { value: "350", label: "venue case buys" },
      { value: "5M", label: "social insights" },
      { value: "$175K", label: "paid media value" },
    ],
    metricFootnote:
      "Paid media value estimated from ~5M social and ambassador impressions at a $35 CPM.",
    challenge:
      "NÜTRL needed a college event platform that could create real product movement, not just logo visibility - with venues, student partners, ambassadors, and social content all reinforcing the same placement.",
    approach:
      "Collegiate Agency positioned NÜTRL as presenting sponsor of the Night School Tour, connecting venue case buys, local organization partner cases, tour content, and ambassador posts into one product-placement campaign.",
    results:
      "The sponsorship drove 350 venue case buys, 75 additional cases through local organization partners, roughly 5M social insights, and an estimated $175,000 in paid media value.",
    article: nutrlNightSchoolArticle,
  },
];

/**
 * Featured /work cards, Dec 13, 2026. Measured figures only, from the
 * Night School Fall 2026 recap (Oct 13, 2026), the Dallas BeatBox recap
 * (Nov 5, 2026; posts read Nov 12, 2026), the Austin BeatBox recap
 * (Nov 3, 2026), and the Polymarket partner-dashboard export (through Oct 8, 2026).
 * No estimates, and no headliner, DJ, or fraternity names.
 * The one Polymarket dollar sentence was approved by Shane Michelon on Dec 13, 2026.
 */
const featuredCaseStudies: CaseStudy[] = [
  // Sources: Night School Fall 2026 recap (report Oct 13, 2026; social pulled Oct 13, 2026)
  //          BeatBox Dallas recap (Tree Haus bar report; post data read Nov 12, 2026)
  {
    slug: "night-school-tour-fall-2026-nutrl-beatbox",
    date: "2026-12-13",
    dateModified: "2026-12-13",
    metaTitle: "Night School Tour: NÜTRL and BeatBox",
    metaDescription:
      "Night School Tour, Fall 2026: 13 shows across 12 campus markets with NÜTRL and BeatBox, 3,232,103 organic content views, and a Dallas BeatBox Takeover.",
    image: "/images/work/nutrl-can-activation.jpg",
    imageAlt: "Staffer holding a NUTRL can at the branded NUTRL bar cart",
    brand: "NÜTRL × BeatBox",
    aboutBrands: ["NÜTRL", "BeatBox"],
    campuses: "12 campus markets in 10 states, plus Austin and Dallas BeatBox Takeovers",
    type: "Events",
    headline: "Night School Tour, Fall 2026: NÜTRL and BeatBox across 13 college-market shows",
    stat: "3.23M",
    statLabel: "organic content views",
    metrics: [
      { value: "13", label: "shows, Aug 17 to Oct 10" },
      { value: "12", label: "campus markets" },
      { value: "137", label: "BeatBox units sold in Dallas" },
    ],
    metricFootnote:
      "Views: per-post totals across 91 Instagram posts and 16 TikTok videos, pulled Oct 13, 2026 (Night School Fall 2026 recap). Dallas units: Tree Haus bar report, Nov 5, 2026.",
    challenge:
      "NÜTRL and BeatBox wanted to own the college night out across the fall semester, with the brands in the room and in the content, not just on a flyer.",
    approach:
      "NÜTRL was the presenting partner of the Night School Tour and BeatBox ran alongside it in the flyer lockups, in dedicated content and at the bar. The tour ran 13 shows from Aug 17 to Oct 10, 2026, across 12 campus markets in 10 states, from Tulane and LSU to Syracuse, UCSB and Wisconsin. BeatBox then took over two more dates in Austin (Oct 23) and Dallas (Nov 5).",
    results:
      "The tour's organic content drew 3,232,103 views across 91 Instagram posts and 16 TikTok videos, with 8 posts over 100K views. 87.2% of the Instagram account's 90-day views came from non-followers, reaching 101,237 accounts. 35 of 91 campaign posts carried a direct brand placement. At the Dallas BeatBox Takeover, Tree Haus sold 137 BeatBox units to 332 guests, or 0.41 units per person.",
    article: [
      { type: "h2", text: "What ran" },
      {
        type: "p",
        html: "NÜTRL held the title position on the Fall 2026 Night School Tour: it was named in the tour account bio, on the tour poster and across show flyers and captions. BeatBox appeared in the flyer logo lockups and in its own dedicated content, and it had two BeatBox Takeover dates on the poster. On site, both brands were stocked at the bar, and the product showed up in performers' hands and on the decks.",
      },
      {
        type: "p",
        html: "The Oct 13 recap covers 13 shows from Aug 17 to Oct 10, 2026, across 12 campus markets in 10 states. The second BeatBox Takeover ran Nov 5, 2026, at Tree Haus in Dallas. The first one, in Austin, has <a href=\"/work/beatbox-austin-takeover-camp-on-west\">its own case study</a>.",
      },
      { type: "h2", text: "Measured results" },
      {
        type: "table",
        caption: "Night School Tour Fall 2026: measured results",
        columns: ["Measure", "Result", "Source"],
        rows: [
          ["Organic content views (Instagram + TikTok, per-post totals)", "3,232,103", "Platform view counts, pulled Oct 13, 2026"],
          ["Campaign posts", "91 Instagram posts, 16 TikTok videos", "Platform, Oct 13, 2026"],
          ["Posts over 100K views", "8", "Platform, Oct 13, 2026"],
          ["Instagram views from non-followers (last 90 days)", "87.2%", "Instagram dashboard"],
          ["Instagram accounts reached (last 90 days)", "101,237", "Instagram dashboard"],
          ["Campaign posts with a direct NÜTRL or BeatBox placement", "35 of 91", "Content log"],
          ["Pre-show sales, University of Mississippi show", "90% sold out before doors", "Recap, Oct 13, 2026"],
          ["Pre-show sales, Syracuse show", "95% sold out pre-show", "Recap, Oct 13, 2026"],
          ["BeatBox units sold, Dallas (Nov 5)", "137 to 332 guests (0.41 per person)", "Tree Haus bar report"],
        ],
      },
      {
        type: "p",
        html: "What worked: campus interview content was the breakout format, at 986,947 views across 15 pieces, the highest views per piece of any content type. Announcement reels that carried the presenting line outperformed most standalone product edits.",
      },
      {
        type: "p",
        html: "Brands planning a tour sponsorship can compare formats on <a href=\"/services/events\">campus events</a>.",
      },
    ],
  },
  // Source: BeatBox Austin recap (report Nov 3, 2026; POS export; Instagram public data pulled Nov 3, 2026)
  {
    slug: "beatbox-austin-takeover-camp-on-west",
    date: "2026-12-13",
    dateModified: "2026-12-13",
    metaTitle: "BeatBox Austin Takeover Case Study",
    metaDescription:
      "BeatBox took over the bar and branding at a private Night School show at CAMP on West 6th in Austin on Oct 23, 2026: 246 BeatBox items sold in one night.",
    image: "/images/blog/beatbox-poured-behind-bar.jpg",
    imageAlt: "BEATBOX poured from two cartons into a glass at a sponsored bar activation",
    brand: "BeatBox",
    campuses: "Austin, TX (UT Austin audience)",
    type: "Events",
    headline: "BeatBox Austin: a private-show bar takeover that sold 246 BeatBox items in one night",
    stat: "246",
    statLabel: "BeatBox items sold in one night",
    metrics: [
      { value: "233", label: "all-flavors units" },
      { value: "13", label: "BeatBox cocktails" },
      { value: "13", label: "pieces of content" },
    ],
    metricFootnote:
      "Units: CAMP on West POS export for Oct 23, 2026, counting only entries labeled BeatBox. Content: 3 feed posts and 10 stories (content log). Recap dated Nov 3, 2026.",
    challenge:
      "BeatBox wanted to own an entire night in Austin during a big gameday weekend, from the bar to the booth, and see what that did to product sales.",
    approach:
      "On Friday, Oct 23, 2026, during the University of Mississippi vs. UT Austin weekend, BeatBox took over the Night School show at CAMP on West 6th. The bar ran a custom four-flavor BeatBox cocktail menu with iced carton displays, bar mats and branded cups. The screens carried BeatBox creative all night, and guests got BeatBox wearables and instant photo prints.",
    results:
      "CAMP on West's POS recorded 246 BeatBox items sold that night: 233 all-flavors units and 13 BeatBox cocktails. The two Instagram feed posts tied to the show earned 125 engagements (likes, comments and reposts), and the flyer alone drew 14 reposts.",
    article: [
      { type: "h2", text: "On-site activation" },
      {
        type: "ul",
        items: [
          "<strong>Bar:</strong> a custom Austin cocktail menu (Blue Razzberry, Fruit Punch, Pink Lemonade, Juicy Mango), iced carton displays, bar mats and branded cups.",
          "<strong>Screens:</strong> \"The Party Starts Here\" and product creative on the bar and booth displays all night, co-branded with the venue.",
          "<strong>Wearables and giveaways:</strong> tie-dye bucket hats, trucker caps, bandanas, koozies and beaded BeatBox bracelets.",
          "<strong>Photo activation:</strong> BeatBox-framed instant prints guests kept.",
        ],
      },
      { type: "h2", text: "Measured results" },
      {
        type: "table",
        caption: "BeatBox Austin, Oct 23, 2026: measured results",
        columns: ["Measure", "Result", "Source"],
        rows: [
          ["BeatBox items sold", "246", "CAMP on West POS"],
          ["BeatBox all flavors", "233 (94.7%)", "CAMP on West POS"],
          ["BeatBox Cocktail", "13 (5.3%)", "CAMP on West POS"],
          ["Feed engagements (likes, comments, reposts), 2 posts", "125", "Instagram, pulled Nov 3, 2026"],
          ["Pieces of content", "13 (3 feed posts + 10 stories)", "Content log"],
        ],
      },
      {
        type: "p",
        html: "The POS export has no prices, revenue or per-flavor breakdown, and the venue didn't supply a door count, so this page reports units only. This was the first BeatBox Takeover of the <a href=\"/work/night-school-tour-fall-2026-nutrl-beatbox\">Fall 2026 Night School Tour</a>. Austin is also covered on <a href=\"/campus-marketing/austin\">college marketing in Austin</a>.",
      },
    ],
  },
  // Source: Polymarket partner dashboard exports; data through Oct 8, 2026.
  // Shane Michelon approved the one volume/deposits sentence in results on Dec 13, 2026.
  {
    slug: "polymarket-night-school-promo-codes",
    date: "2026-12-13",
    dateModified: "2026-12-13",
    metaTitle: "Polymarket Night School Tour Case Study",
    metaDescription:
      "Polymarket at Night School Tour shows: 449 new accounts through 5 promo codes, 75% of whom placed a trade (data through Oct 8, 2026).",
    cover: "chart",
    imageAlt: "Illustration of a rising bar chart",
    brand: "Polymarket",
    campuses: "University of Mississippi, Wisconsin, UT Austin, Syracuse, plus a tour-wide code",
    type: "Events",
    headline: "Polymarket at Night School shows: 449 new accounts from five promo codes",
    stat: "449",
    statLabel: "new Polymarket accounts",
    metrics: [
      { value: "75%", label: "signed up and placed a trade" },
      { value: "4,911", label: "trades placed" },
      { value: "5", label: "promo codes" },
    ],
    metricFootnote:
      "Polymarket partner dashboard exports, data through Oct 8, 2026. Users deduplicated by user ID; a trader placed at least one trade. No personal user information included.",
    challenge:
      "Polymarket wanted college users who would actually trade, not just sign up, and it needed every signup traceable to the market that produced it.",
    approach:
      "Night School gave Polymarket a dedicated promo code for each tracked tour market (NSOLEMISS, NSWISCO, NSAUSTIN, NSCUSE) plus one tour-wide code, so every cohort could be attributed and followed after the show.",
    results:
      "Through Oct 8, 2026, the five codes delivered 449 new Polymarket accounts. 336 of them (75%) placed at least one trade, for 4,911 trades in total. Trade rate held between 72% and 79% in every market. Wisconsin (NSWISCO) was the most engaged: 117 signups, a 77% trade rate, and 62% of traders still active a week or more after signup. Those users generated $402K in trading volume on $21.6K of deposits.",
    article: [
      { type: "h2", text: "Acquisition funnel" },
      {
        type: "table",
        caption: "Polymarket signups through Night School codes (data through Oct 8, 2026)",
        columns: ["Stage", "Users", "% of signups"],
        rows: [
          ["Signed up with a Night School code", "449", "100%"],
          ["Completed identity verification", "379", "84%"],
          ["Made a deposit", "345", "77%"],
          ["Placed at least one trade", "336", "75%"],
        ],
      },
      { type: "h2", text: "By market" },
      {
        type: "table",
        caption: "Signups and traders by promo code",
        columns: ["Code", "Signups", "Traders", "Trade rate"],
        rows: [
          ["nightschool (tour-wide)", "126", "92", "73%"],
          ["NSOLEMISS", "120", "90", "75%"],
          ["NSWISCO", "117", "90", "77%"],
          ["NSAUSTIN", "54", "39", "72%"],
          ["NSCUSE", "33", "26", "79%"],
          ["Total (deduplicated)", "449", "336", "75%"],
        ],
      },
      {
        type: "p",
        html: "One user appears under two codes and is counted once in the total. The NSAUSTIN and NSCUSE exports are from early September and reflect younger cohorts. NSWISCO data runs through Oct 8, 2026.",
      },
      { type: "h2", text: "Retention" },
      {
        type: "table",
        caption: "Traders still active after signup",
        columns: ["Signal", "All markets", "NSWISCO"],
        rows: [
          ["Active 24+ hours after signup", "65%", "74%"],
          ["Active 7+ days after signup", "47%", "62%"],
          ["Active 30+ days after signup", "21%", "25%"],
        ],
      },
      {
        type: "p",
        html: "The same 38 University of Mississippi users, measured on Sep 1 and again on Sep 15, grew trades from 215 to 580 with no added acquisition. Brands that want attributable campus signups can see the <a href=\"/services/events\">campus events</a> page.",
      },
    ],
  },
];

/** Every case study with a live URL. The homepage keeps `caseStudies`. */
export const allCaseStudies: CaseStudy[] = [...caseStudies, ...featuredCaseStudies];

export const WORK_FEATURED_SLUGS = [
  "night-school-tour-fall-2026-nutrl-beatbox",
  "beatbox-austin-takeover-camp-on-west",
  "polymarket-night-school-promo-codes",
] as const;

export function workCaseStudies(): CaseStudy[] {
  return WORK_FEATURED_SLUGS.map((slug) => {
    const study = allCaseStudies.find((item) => item.slug === slug);
    if (!study) throw new Error("Missing featured case study " + slug);
    return study;
  });
}

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return allCaseStudies.find((c) => c.slug === slug);
}

/** Meta description for a case study. Matches the work detail document description. */
export function caseStudyDescription(study: CaseStudy): string {
  if (study.metaDescription) return study.metaDescription;
  const result = study.stat && study.statLabel ? ` ${study.stat} ${study.statLabel}` : "";
  return `${study.type} case study: ${study.headline}.${result}${study.sample ? " (sample)." : "."}`;
}

/** Human-readable date without pulling in a date library. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[m - 1]} ${d}, ${y}`;
}

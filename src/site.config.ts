/**
 * SINGLE SOURCE OF TRUTH
 * ----------------------
 * Company name, contact info, stat tokens, campus list, nav, socials, offices and
 * feature flags all live here. Editing this file re-brands and re-configures the
 * whole site. Nothing is hard-coded in components.
 *
 * See README → "Launch runbook" for the fill-in checklist.
 */

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
};

export type StatToken = {
  /** Stable key so other pages can pull the same figure (e.g. proof strips). */
  key?: string;
  /** The value to render literally. Keep as an [X] token until you have a real number. */
  value: string;
  label: string;
  /**
   * Tighter label for the hero strip, which is one line inside a height-capped
   * hero. Falls back to `label` when absent.
   */
  shortLabel?: string;
};

export type Office = {
  name: string;
  /** Short public line on the contact page, beside the street address. */
  address: string;
  phone: string;
  /** Owner-confirmed staffed office. */
  streetAddress: string;
  postalCode: string;
  addressLocality: string;
  addressRegion: string;
  addressCountry: string;
  numberOfEmployees: number;
};

/** Street line for the footer and the contact page. */
export function formatOfficeAddress(office: Office): string {
  return `${office.streetAddress}, ${office.addressLocality}, ${office.addressRegion} ${office.postalCode}`;
}

export const siteConfig = {
  /**
   * The agency brand name - a single swappable token referenced everywhere.
   * Change it once and the entire site (nav, hero, footer, meta, forms, emails)
   * updates. Later: replace <Logo /> internals with an SVG wordmark.
   */
  companyName: "Collegiate Agency",

  /** Legal entity name - used in emails, legal pages, and copyright. */
  companyLegalName: "Collegiate Agency LLC",

  /**
   * Default byline for insight articles. Frontmatter may override the name.
   * The only profile attached to this person is the LinkedIn URL. No bio,
   * headshot, or other social profiles belong here.
   */
  articleAuthor: {
    name: "Shane Michelon",
    jobTitle: "Founder",
    linkedIn: "https://www.linkedin.com/in/shane-michelon-189549227",
  },

  /** Root domain (no protocol) - used to build email addresses and canonical URLs. */
  companyDomain: "collegiateagency.com",

  /**
   * Brand line used in the hero and social-image artwork.
   * The homepage <title> is the category title in src/lib/seo.ts, not this line.
   */
  tagline: "Where brands meet campus culture.",
  /** One sentence for llms.txt and other machine-readable summaries. */
  definition:
    "Collegiate Agency is a college and campus marketing agency for campus events and brand ambassador programs.",
  description:
    "A college and campus marketing agency for campus events and brand ambassador programs, connecting brands with students where they live, study, and go out.",

  /** Canonical URL for SEO/sitemap. Update to your production domain before launch. */
  url: "https://collegiateagency.com",

  /**
   * Real credibility line. Toggle off with `showCredibility: false` if you'd rather
   * not surface it. Copy is original; the ZMM / Night School pedigree is real.
   */
  showCredibility: true,
  credibilityLine:
    "Backed by the team behind ZMM Events and the Night School college tour.",

  /** Primary contact info - sourced from Shane's ZMM email signature. */
  contact: {
    email: "shane@zmmevents.com",
    phone: "",
    location: "New York, NY",
  },

  /** Confirmed staffed office. Street and postal code were confirmed November 18, 2026. */
  offices: [
    {
      name: "New York",
      address: "Brand partnerships and campus activations",
      phone: "",
      streetAddress: "66 W Broadway, Suite 201",
      postalCode: "10007",
      addressLocality: "New York",
      addressRegion: "NY",
      addressCountry: "US",
      numberOfEmployees: 6,
    },
  ] as Office[],

  /** Public social links. */
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/zmmevents" },
    { label: "Night School", href: "https://www.instagram.com/nightschooltour" },
    { label: "ZMM Events", href: "https://www.zmm.events" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/collegiate-agency" },
  ] as { label: string; href: string }[],

  /**
   * REAL headline stats. Animated as counters on the homepage. `key` lets other
   * sections (e.g. service-page proof strips) pull the same number from one place.
   */
  stats: [
    { key: "ambassadors", value: "2,000", label: "student ambassadors" },
    { key: "campuses", value: "21", label: "campuses" },
    { key: "brands", value: "20+", label: "brands served" },
    {
      key: "socialReach",
      value: "20M+",
      label: "social reach across campuses nationwide",
      shortLabel: "social reach",
    },
    { key: "studentsReached", value: "100K+", label: "students reached" },
    {
      key: "speedToActivation",
      value: "7 days",
      label: "signed SOW to boots on the ground",
      shortLabel: "SOW to boots on the ground",
    },
  ] as StatToken[],

  /**
   * REAL campus network - the markets the agency's network spans / is launching
   * across. Framed honestly (markets, not "years of operation").
   */
  campuses: [
    { school: "Ohio State", city: "Columbus, OH", color: "#BB0000" },
    { school: "Wisconsin", city: "Madison, WI", color: "#C5050C" },
    { school: "Minnesota", city: "Minneapolis, MN", color: "#7A0019" },
    { school: "Iowa", city: "Iowa City, IA", color: "#FFCD00" },
    { school: "Michigan State", city: "East Lansing, MI", color: "#18453B" },
    { school: "Nebraska", city: "Lincoln, NE", color: "#D00000" },
    { school: "Kansas", city: "Lawrence, KS", color: "#0051BA" },
    { school: "Florida", city: "Gainesville, FL", color: "#0021A5" },
    { school: "USF", city: "Tampa, FL", color: "#006747" },
    { school: "Tulane", city: "New Orleans, LA", color: "#418FDE" },
    { school: "LSU", city: "Baton Rouge, LA", color: "#461D7C" },
    { school: "Ole Miss", city: "Oxford, MS", color: "#CE1126" },
    { school: "South Carolina", city: "Columbia, SC", color: "#73000A" },
    { school: "NC State", city: "Raleigh, NC", color: "#CC0000" },
    { school: "Syracuse", city: "Syracuse, NY", color: "#F76900" },
    { school: "Rutgers", city: "New Brunswick, NJ", color: "#CC0033" },
    { school: "Maryland", city: "College Park, MD", color: "#E03A3E" },
    { school: "SMU", city: "Dallas, TX", color: "#0033A0" },
    { school: "UT Austin", city: "Austin, TX", color: "#BF5700" },
    { school: "Arizona State", city: "Tempe, AZ", color: "#8C1D40" },
    { school: "San Diego State", city: "San Diego, CA", color: "#A6192E" },
  ] as { school: string; city: string; /** Primary school colour, for UI accents. */ color: string }[],

  /**
   * The three brand prongs. `href` points into the /services hub (per-block anchor),
   * which is the sole services entry point; detail pages exist only where useful.
   */
  services: [
    {
      slug: "events",
      label: "Events",
      href: "/services#events",
      blurb: "Campus activations, planned and staffed end to end.",
    },
    {
      slug: "brand-ambassadors",
      label: "Brand Ambassadors",
      href: "/services#brand-ambassadors",
      blurb: "A vetted student rep network that becomes your voice on campus.",
    },
    {
      slug: "product-placement",
      label: "Product Placement",
      href: "/services/product-placement",
      blurb: "Greek-life product placements with dedicated media deliverables.",
    },
  ] as const,

  /**
   * The /services hub is the sole services entry point - the top-nav "Services"
   * item is a single plain link to it (no dropdown). Kept as a flag for clarity;
   * the dropdown UI has been removed from the Navbar entirely.
   */
  servicesNavDropdown: false,

  /** Primary nav. "Services" links to the hub; the three channels live inside it. */
  nav: [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Pricing", href: "/pricing" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Insights", href: "/insights" },
    { label: "Contact", href: "/contact" },
  ] as NavItem[],

  /** Budget ranges for the contact form. */
  budgetRanges: [
    "One campus",
    "A few campuses",
    "A season or a tour",
    "Not sure yet",
  ],
} as const;

export type SiteConfig = typeof siteConfig;

/** Derived email defaults (env vars override these - see src/lib/email.ts). */
export const emailDefaults = {
  from: `${siteConfig.companyName} <hello@${siteConfig.companyDomain}>`,
  // Destination for ALL internal notifications (brand + ambassador + portal).
  // Override with AGENCY_INBOX env var.
  inbox: "shane@zmmevents.com",
};

/** Public fallback when a lead notification email is rejected. */
export function leadDeliveryError(): string {
  return `We couldn't deliver your message. Please email us at ${siteConfig.contact.email}.`;
}

/** How long ambassador ID images should be retained before deletion. */
// TODO: implement a scheduled cleanup routine (cron / Vercel Cron) that deletes
// ambassador-ids/* older than this once verification is complete.
export const ID_RETENTION_DAYS = Number(process.env.ID_RETENTION_DAYS) || 90;

/** Portal: enforce a single active job per ambassador at a time. */
export const ONE_JOB_AT_A_TIME =
  (process.env.ONE_JOB_AT_A_TIME ?? "true").toLowerCase() !== "false";

/** Look up a headline stat value by key; falls back to a token if missing. */
export function getStat(key: string): string {
  return siteConfig.stats.find((s) => s.key === key)?.value ?? "[X]";
}

// ─────────────────────────────────────────────────────────────────────────────
// PRICING - per service slug. Edit ranges/copy here; pages read from this.
// ─────────────────────────────────────────────────────────────────────────────
export type ServicePricing = {
  range: string;
  unit: string;
  included: string;
  note: string;
};

/** The only public price. Ambassador programs and product placement are custom quotes. */
export const EVENT_SPONSORSHIP_RANGE = "$1,000 to $150,000";

export const pricing: Record<string, ServicePricing> = {
  events: {
    range: EVENT_SPONSORSHIP_RANGE,
    unit: "",
    included: "Event sponsorship",
    note: "Custom quotes based on campuses and scope. Contact us.",
  },
  "product-placement": {
    range: "Custom quote",
    unit: "",
    included: "Product placement",
    note: "Custom quotes based on campuses and scope. Contact us.",
  },
  "brand-ambassadors": {
    range: "Custom quote",
    unit: "",
    included: "Ambassador program",
    note: "2 dedicated social posts (flyers or videos) with links and brand tags. Custom quotes based on campuses and scope. Contact us.",
  },
};

/** A short, human price note pulled from the single pricing source (never hardcoded). */
function priceNote(slug: keyof typeof pricing): string {
  const p = pricing[slug];
  return `${p.range} ${p.unit}`.trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// SERVICES HUB - the /services page. Brands are the page; ambassador recruiting
// stays as a lower section. All copy is data-driven from here. Price notes
// reference the pricing config above so they never drift. Images reuse existing
// /public assets; swap paths freely.
// ─────────────────────────────────────────────────────────────────────────────
export type CapabilityBlock = {
  /** Optional stable anchor id for /services blocks. */
  id?: string;
  eyebrow: string;
  heading: string;
  /** One or two columns of bullet points. */
  columns: string[][];
  image?: string;
  imageAlt?: string;
  priceNote?: string;
  cta?: { label: string; href: string };
};

export type PerkCard = { icon: string; title: string; body: string };

export type ServicesHub = {
  /** Document title lead. The brand suffix is added only when it still fits. */
  documentTitle: string;
  /** Meta, Open Graph, Twitter, and WebPage description. Brand buyers only. */
  description: string;
  /** Visible H1. Brands are the page; student recruiting is a lower section. */
  heroTitle: string;
  intro: string;
  brands: {
    intro: string;
    blocks: CapabilityBlock[];
    cta: { label: string; href: string };
  };
  students: {
    intro: string;
    howItWorks: CapabilityBlock;
    perks: PerkCard[];
    cta: { label: string; href: string };
  };
};

export const servicesHub: ServicesHub = {
  documentTitle: "Campus Marketing Agency for Brands",
  description:
    "A campus marketing agency brands hire for campus events, brand ambassadors, and product placement at colleges nationwide, run end to end by Collegiate Agency.",
  heroTitle: "A campus marketing agency for brands.",
  intro:
    "Brands hire Collegiate Agency, a campus marketing agency, for campus events, brand ambassadors, and product placement.",
  brands: {
    intro:
      "Brands get real campus presence through three channels - events, ambassadors, and product placement - run end to end by a team that operates Gen-Z events nationally.",
    blocks: [
      {
        eyebrow: "On-campus activations",
        heading: "Events",
        columns: [
          [
            "Event sponsorships and campus activations",
            "Welcome-week & syllabus-week shows via the Night School Tour",
            "Tailgates, sampling & experiential moments",
          ],
          [
            "Greek & student-club sponsorships",
            "Access to our event and trip sponsorship inventory, including ZMM Events, destination trips, and Thaw Out",
          ],
        ],
        priceNote: priceNote("events"),
        image: "/images/thaw-out/thaw-out-02.jpg",
        imageAlt: "College festival crowd and stage activation",
        cta: { label: "Learn more", href: "/services/events" },
      },
      {
        eyebrow: "Boots on the ground + social stories",
        heading: "Brand Ambassadors",
        columns: [
          [
            "A vetted student rep network",
            "Sampling & flyering",
            "Friend group product distribution",
            "Tabling & event staffing",
          ],
          [
            "Pop-up activations",
            "2 dedicated social posts (flyers or videos) with links and brand tags",
            "Recruit → screen → train → manage",
            "Optional paid media boosting",
          ],
        ],
        priceNote: priceNote("brand-ambassadors"),
        image: "/images/thaw-out/thaw-out-03.jpg",
        imageAlt: "Student ambassadors running an on-campus activation",
        cta: { label: "Learn more", href: "/services/brand-ambassadors" },
      },
      {
        id: "product-placement",
        eyebrow: "Product placement",
        heading: "Product Placement",
        columns: [
          [
            "Custom quote based on campuses and scope",
            "Product placed with a sorority (chapter)",
            "Product placed directly with campus social leaders",
          ],
          [
            "Dedicated media deliverables for each sorority (chapter)",
            "Built for brands that need product in student hands",
          ],
        ],
        priceNote: priceNote("product-placement"),
        image: "/images/thaw-out/thaw-out-01.jpg",
        imageAlt: "Product placement table with branded drinks at a college event",
        cta: { label: "Learn more", href: "/services/product-placement" },
      },
    ],
    cta: { label: "Get a plan and pricing", href: "/contact" },
  },
  students: {
    intro:
      "Get paid to rep the brands you already love - on your own campus, around your class schedule.",
    howItWorks: {
      eyebrow: "The path",
      heading: "How it works",
      columns: [
        [
          "Apply and get verified",
          "Get matched to a brand job",
          "Post or activate on campus",
          "Get paid in cash and/or product",
        ],
      ],
      image: "/images/thaw-out/thaw-out-07.jpg",
      imageAlt: "Students at a Night School Tour show",
      cta: { label: "Apply now", href: "/become-an-ambassador" },
    },
    perks: [
      { icon: "DollarSign", title: "Get paid", body: "Cash for every job you complete - no vague \"exposure\" deals." },
      { icon: "Gift", title: "Free product", body: "Keep the products from the brands you rep." },
      { icon: "CalendarClock", title: "Flexible", body: "Work around your class schedule, not against it." },
      { icon: "Briefcase", title: "Real experience", body: "Build a resume and portfolio brands actually recognize." },
      { icon: "ShieldCheck", title: "One job at a time", body: "No oversaturation - you rep one brand at a time." },
      { icon: "Zap", title: "Fast payouts", body: "Submit your proof and get paid quickly." },
      { icon: "Music", title: "Work the events", body: "Staff the Night School Tour and other live shows." },
      { icon: "Video", title: "Create UGC", body: "Get better on camera and grow your own channels." },
    ],
    cta: { label: "Become an ambassador", href: "/become-an-ambassador" },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// CLIENTS - revolving marquee logos. `file` is self-hosted at /public/logos/
// (populated by scripts/fetch-assets.mjs at build). `remote` is the live source
// used as a fallback if the self-hosted file is missing. Reorder/remove freely.
// ─────────────────────────────────────────────────────────────────────────────
export type Client = { name: string; file: string; remote?: string; url?: string };

export const clients: Client[] = [
  ...Array.from({ length: 22 }, (_, i) => {
    const n = i + 1;
    return {
      name: `ZMM sponsor ${n}`,
      file: `sponsor${n}.png`,
      remote: `https://www.zmm.events/assets/sponsors/sponsor${n}.png`,
    };
  }),
  // Polymarket - self-hosted SVG wordmark (see /public/logos/polymarket.svg).
  { name: "Polymarket", file: "polymarket.svg", url: "https://polymarket.com" },
  // Beverage/energy brands - self-hosted SVG wordmarks. Drop a real logo file at
  // the same /public/logos path (any format) to upgrade from the wordmark.
  { name: "NÜTRL", file: "nutrl.svg" },
  { name: "Cutwater Spirits", file: "cutwater.svg" },
  { name: "Phorm Energy", file: "phorm-energy.svg" },
  { name: "BeatBox", file: "beatbox.svg" },
];

// ─────────────────────────────────────────────────────────────────────────────
// TESTIMONIALS - rendered in the slow-scrolling marquee right below the brand
// logos on the home page (see TestimonialMarquee). A testimonial with an empty
// `quote` is skipped automatically, so a name/title can be staged now and the
// quote pasted in later.
// ─────────────────────────────────────────────────────────────────────────────
export type Testimonial = { name: string; title: string; quote: string };

export const testimonials: Testimonial[] = [
  {
    name: "Troy Osinoff",
    title: "Founder, Zagged",
    quote:
      "Shane runs a tight ship when it comes to in-person campaigns for brands. I always offer his services to my clients since I know I can trust him to deliver.",
  },
  {
    name: "Ryland",
    title: "Head of Marketing, Stripz",
    quote:
      "Shane has successfully run a few event-focused campaigns for my brand and has delivered on the KPIs we wanted each time. Will continue to use his team's services in the future.",
  },
  {
    name: "Christopher Culnane",
    title: "Founder, Culnane Creative Agency",
    quote:
      "Shane, Zach, and their team go above and beyond to make sure they deliver on what they promise for my clients. They have successfully ran a few campaigns with us, and we will be doing many more in the future. One highlight from our collaboration is their brand-focused Super Bowl show. Anything college-focused marketing too, these are your guys!",
  },
  {
    name: "Katie Frommelt",
    title: "Trade & Activation Marketing, Beyond Beer (Anheuser-Busch)",
    quote:
      "The Beyond Beer team at Anheuser-Busch has greatly enjoyed working with ZMM for the past two Super Bowls and are already planning our third. Because of their strategic partnerships, connection to talent, and overall organization, they are also doing a country-wide live music “Night School” Tour with Beyond Beer. We keep finding more reasons to work with them because they are the best of the best!",
  },
  {
    name: "Dylan Ander",
    title: "Founder, Mentionstack",
    quote:
      "Shane and his team of marketing wizards have an understanding of the college markets like no other and just know when to double down, and when to pull back. Would refer Collegiate Agency to any of my clients at Mentionstack if they needed help reaching Gen Z/College Students.",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// TEAM - rendered on /about. Drop a headshot at the `photo` path (e.g.
// public/team/shane-michelon.jpg) to show it; until then a clean initials avatar
// is shown. Optionally add a `linkedin` URL to link the card.
// ─────────────────────────────────────────────────────────────────────────────
export type TeamMember = {
  name: string;
  title: string;
  photo?: string;
  linkedin?: string;
};

export const team: TeamMember[] = [
  {
    name: "Shane Michelon",
    // The about page and Person node use articleAuthor (Founder, LinkedIn only).
    // Do not put ZMM Events or SOS Consultants titles on this card.
    title: "Founder",
    photo: "/team/shane-michelon.png",
  },
  {
    name: "Zach Maitlin",
    title: "Founder, ZMM Events",
    photo: "/team/zach-maitlin.png",
  },
  {
    name: "AJ Deaugustine",
    title: "Chief Operating Officer",
    photo: "/team/aj-deaugustine.webp",
  },
  {
    name: "Ronan Rolstan",
    title: "Head of Partnerships, ZMM & Night School Tour",
    photo: "/team/ronan-rolstan.png",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// EVENT PHOTOS - real ZMM event imagery, self-hosted at /public/images/events/
// (populated by scripts/fetch-assets.mjs). A curated spread of the t1–t54 set.
// Swap in higher-res originals later by replacing the files.
// ─────────────────────────────────────────────────────────────────────────────
export const eventPhotos: string[] = [
  "t1.jpg", "t4.jpg", "t7.jpg", "t10.jpg", "t13.jpg", "t16.jpg", "t20.jpg",
  "t24.jpg", "t28.jpg", "t32.jpg", "t37.jpg", "t42.jpg", "t47.jpg", "t51.jpg",
  "t53.jpg", "t54.jpg",
];

/** Live source for an event photo, used as a fallback before the gradient. */
export function eventPhotoRemote(file: string): string {
  return `https://www.zmm.events/assets/ticker/${file}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// SITE PHOTOS - real Collegiate Agency activation photography used across the
// site and in the homepage photo carousel. Files are self-hosted under
// /public/images/hero/, so they are served (and optimized) from our own domain
// instead of a stock host. `seed` only feeds the seeded `photoFallback` used if
// a file ever 404s; a gradient is the final fallback. To swap a photo, drop the
// new file in /public/images/hero/ and point `src` at it.
// ─────────────────────────────────────────────────────────────────────────────
export type SitePhoto = { src: string; alt: string; seed: string };

// Order matters: the first entry leads the hero carousel and is the photo the
// Book a Call page shows. Lead with people at the activation, not with product
// shots - close-up product photography stays in /public/images/activations/ and
// is deliberately out of this rotation.
export const sitePhotos: SitePhoto[] = [
  {
    src: "/images/hero/03-nutrl-crowd-campus-event.jpg",
    alt: "Two attendees holding a NUTRL can in the crowd at a sponsored campus event",
    seed: "nutrl-crowd",
  },
  {
    src: "/images/hero/01-beatbox-stage-crowd.jpg",
    alt: "BEATBOX carton held up toward the stage and crowd at a sponsored live event",
    seed: "beatbox-stage",
  },
  {
    src: "/images/hero/02-campus-nightlife-pair.jpg",
    alt: "Two attendees with sponsor product at a campus nightlife activation",
    seed: "campus-nightlife-pair",
  },
  {
    src: "/images/hero/09-nutrl-toast-tent.jpg",
    alt: "Attendees toasting NUTRL cans under the tent at a sponsored campus event",
    seed: "nutrl-toast",
  },
  {
    src: "/images/hero/05-beatbox-performer-stage.jpg",
    alt: "Performer on stage holding a BEATBOX carton at a sponsored tour stop",
    seed: "beatbox-performer",
  },
  {
    src: "/images/hero/06-nutrl-pair-venue.jpg",
    alt: "Two attendees holding NUTRL cans at a sponsored venue event",
    seed: "nutrl-pair-venue",
  },
  {
    src: "/images/hero/08-dazed-staffed-table.jpg",
    alt: "Staffed Dazed activation table with branded merchandise at an outdoor campus event",
    seed: "dazed-table",
  },
  {
    src: "/images/hero/07-beatbox-festival-crowd.jpg",
    alt: "Attendee in the crowd with a BEATBOX carton at a sponsored festival activation",
    seed: "beatbox-festival",
  },
  {
    src: "/images/hero/10-beatbox-trio-venue.jpg",
    alt: "Three attendees holding BEATBOX cartons outside a sponsored venue event",
    seed: "beatbox-trio",
  },
  {
    src: "/images/hero/12-nutrl-can-outdoor.jpg",
    alt: "Attendee holding a NUTRL can at an outdoor campus event",
    seed: "nutrl-outdoor",
  },
  {
    src: "/images/hero/13-nutrl-bar-cart.jpg",
    alt: "Branded NUTRL bar cart staffed at a campus event activation",
    seed: "nutrl-cart",
  },
  {
    src: "/images/hero/11-beatbox-attendees-pair.jpg",
    alt: "Two attendees holding BEATBOX cartons at a sponsored venue event",
    seed: "beatbox-pair",
  },
  {
    src: "/images/hero/14-dazed-caps-trio.jpg",
    alt: "Three attendees wearing branded Dazed caps at a campus activation",
    seed: "dazed-caps",
  },
  {
    src: "/images/hero/04-stiizy-event-staffing.jpg",
    alt: "Staffer running a giant-dice game beside a branded STIIZY inflatable",
    seed: "stiizy-staffing",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// HERO COLLAGE - optional manual override for the homepage hero reel. By
// default the reel reads every image in /public/images/hero/ automatically (see
// src/lib/hero-photos.ts), so dropping a file in that folder is enough. Only
// list photos here to pin a specific subset or order for the hero alone.
// Example: { src: "/images/hero/nutrl-tailgate.jpg", alt: "NÜTRL campus tailgate", seed: "nutrl-1" }
// ─────────────────────────────────────────────────────────────────────────────
export const heroCollage: SitePhoto[] = [];

/** Guaranteed real-photo fallback (rights-safe, always resolves). */
export function photoFallback(seed: string, w = 1200, h = 900): string {
  return `https://picsum.photos/seed/ch-${seed}/${w}/${h}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// EVENT & TRIP SPONSORSHIP DIRECTORY - Events page. Grouped by category.
// Fill valuePerEvent / basePackage / presentingSponsor; use "[$ -]" for unknowns.
// ─────────────────────────────────────────────────────────────────────────────
/** A single sellable tier (e.g. Thaw Out's Presenting / Title / Founder). */
export type SponsorshipTier = {
  name: string;
  price: string;
  /** Short line describing what the tier is. */
  summary?: string;
  /** True for category-exclusive tiers (only one per category per market). */
  exclusive?: boolean;
  benefits: string[];
};

export type SponsorshipItem = {
  name: string;
  description: string;
  valuePerEvent: string;
  basePackage?: string;
  presentingSponsor?: string;
  /** What's included at each tier (shown when that tier is selected). */
  baseDetail?: string;
  presentingDetail?: string;
  /**
   * Three-tier inventory (festival markets). When present, the card renders the
   * tier layout; when absent it falls back to the two-field base/presenting layout,
   * keeping existing groups (ZMM, destination trips, venues) unchanged.
   */
  tiers?: SponsorshipTier[];
  /** Optional festival-market metadata. */
  eventDate?: string;
  venue?: string;
  capacity?: string;
  /** Optional proof/event image shown inline on classic sponsorship cards. */
  image?: { src: string; alt: string };
  /** Human-readable source label for reporting/internal review. */
  imageSource?: string;
  /** Optional source-backed facts shown under the card stats. */
  highlights?: string[];
  /** Optional owner/contact line for venue partnerships. */
  contact?: { name: string; role: string; email: string; phone?: string };
  /**
   * Optional link to a hosted album ("View past activation photos →"). Available on
   * every item across all groups; leave "" to hide. Editable - point at a Drive folder.
   */
  photosUrl?: string;
};

/** A stat card (value + label) used in proof blocks. */
export type ProofStat = { value: string; label: string };
/** One product's on-site volume, for the bar comparison. */
export type DrinkVolume = { name: string; cases: number };
/** A text-only past-sponsor case study (no third-party logos). */
export type SponsorCaseStudy = { brand: string; body: string };
/** A captioned insight screenshot rendered as evidence (not decoration). */
export type InsightShot = { src: string; caption: string; alt: string };

/** "Why it works" diligence block for festival groups. */
export type SponsorshipProof = {
  heading: string;
  intro: string;
  reachStats: ProofStat[];
  giveawayBenchmark: string;
  audience: { intro: string; stats: ProofStat[]; notes: string[] };
  viral: { body: string; label: string };
  consumption: { intro: string; totalDrinks: string; revenue: string; byProduct: DrinkVolume[] };
  caseStudies: SponsorCaseStudy[];
  talent: { intro: string; performers: string[] };
  athletes: string;
  insights: InsightShot[];
};

/** Inline photo gallery (festival groups). Files resolve under `dir`; missing files hide gracefully. */
export type SponsorshipGallery = { dir: string; files: string[]; alt: string };

export type SponsorshipGroup = {
  id: string;
  title: string;
  intro: string;
  /** Longer positioning paragraph shown under the header (festival groups). */
  positioning?: string;
  /** Group-level annual pricing (used by portfolio groups like the trips). */
  groupPricing?: { base: string; presenting: string };
  /** Season-bundle upsell card (festival groups). */
  seasonBundle?: { intro: string; tiers: { name: string; price: string }[]; note: string };
  /** "Why it works" diligence block, rendered above the market cards. */
  proof?: SponsorshipProof;
  /** Inline photo gallery (festival groups). */
  gallery?: SponsorshipGallery;
  items: SponsorshipItem[];
  comingSoon?: boolean;
};

// Thaw Out sells the same three tiers in every market - defined once, reused per
// market so the four cards stay in sync. Prices are OUR sell prices (see §4);
// partner cost is never stored in this repo.
const thawTiers: SponsorshipTier[] = [
  {
    name: "Presenting Sponsor",
    price: EVENT_SPONSORSHIP_RANGE,
    summary: '"Thaw Out Presented By [Brand]" - naming rights at that campus.',
    benefits: [
      'Festival named "Thaw Out Presented By [Brand]" at that campus',
      "Main stage visibility and naming rights",
      "Product featured with campus leaders and student-athletes",
      "Logo on all festival marketing - poster, map, digital, wristband",
      "20 VIP tickets",
      "Premium activation space (10x20)",
      "3 dedicated Instagram posts",
      "Post-event ROI case study",
    ],
  },
  {
    name: "Title Sponsor",
    price: EVENT_SPONSORSHIP_RANGE,
    summary: '"[Brand] Official [Category]" - exclusive category ownership, one per category per market.',
    exclusive: true,
    benefits: [
      '"[Brand] Official [Category]" designation',
      "Exclusive category ownership - only one per category per market",
      "Logo on all festival marketing",
      "15 VIP tickets",
      "Activation space (10x20)",
      "Product placement with campus leaders",
      "3 dedicated Instagram posts",
      "On-site sampling and organic visibility",
    ],
  },
  {
    name: "Founder Sponsor",
    price: EVENT_SPONSORSHIP_RANGE,
    summary: "Entry point for building campus presence or testing a market.",
    benefits: [
      "Logo on festival materials and digital assets",
      "8 VIP tickets",
      "Activation space (10x20)",
      "Product placement with campus leaders",
      "Event mention and social visibility",
      "3 Instagram post mentions",
    ],
  },
];

function thawMarket(name: string, eventDate: string, venue: string, imageFile?: string): SponsorshipItem {
  return {
    name,
    description: `${venue} · ${eventDate}`,
    valuePerEvent: "8,000",
    eventDate,
    venue,
    capacity: "8,000",
    tiers: thawTiers,
    image: imageFile ? { src: `/images/thaw-out/${imageFile}`, alt: `Thaw Out Music Festival event crowd and sponsor activation imagery for ${name}` } : undefined,
    imageSource: imageFile ? "Existing repo Thaw Out gallery" : undefined,
    photosUrl: "", // editable - point at a Drive album to show "View past activation photos →"
  };
}

export const eventSponsorships: {
  intro: string;
  groups: SponsorshipGroup[];
} = {
  intro:
    "Put your brand at the center of the moments students plan their whole year around.",
  groups: [
{
      id: "destination-trips",
      title: "Destination Trips",
      intro: "Annual destination-trip sponsorships Collegiate Agency runs across spring break, senior trips, and custom travel programs. Event sponsorship runs from $1,000 to $150,000.",
      groupPricing: {
        base: EVENT_SPONSORSHIP_RANGE,
        presenting: EVENT_SPONSORSHIP_RANGE,
      },
      items: [
        {
          name: "Puerto Vallarta - Spring Break",
          description: "Spring Break destination trip with a concentrated student travel audience.",
          valuePerEvent: "2,000+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Spring Break destination trip",
            "College travel audience in a high-energy resort market",
            "Strong fit for beverage, travel, apparel, fintech, and lifestyle activations",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Cancún - Spring Break",
          description: "Spring Break destination trip built around one of the largest college travel markets.",
          valuePerEvent: "3,000+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Spring Break destination trip",
            "Large-format college travel audience",
            "Resort-market environment for sampling, hospitality, and content capture",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Cabo - Spring Break",
          description: "Spring Break destination trip with a premium resort-market student audience.",
          valuePerEvent: "2,500+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Spring Break destination trip",
            "Premium college travel and nightlife market",
            "Activation-friendly resort and party environment",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Punta Cana - Spring Break",
          description: "Spring Break destination trip in a high-demand Caribbean resort market.",
          valuePerEvent: "2,000+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Spring Break destination trip",
            "Caribbean resort-market student audience",
            "Strong fit for travel, beverage, wellness, and lifestyle sponsors",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Miami - Spring Break",
          description: "Spring Break destination trip in a major nightlife and hospitality market.",
          valuePerEvent: "3,000+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Spring Break destination trip",
            "Major U.S. nightlife and hospitality market",
            "Content-friendly student travel environment",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Florida - Spring Break",
          description: "Spring Break destination trip across Florida student-travel markets.",
          valuePerEvent: "2,500+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Spring Break destination trip",
            "Drive-market and fly-in student travel audience",
            "Flexible activation fit across beach, nightlife, and hospitality moments",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Las Vegas - Senior Trip",
          description: "Senior-year celebration trip built around nightlife, hospitality, and milestone travel.",
          valuePerEvent: "2,500+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Senior-year celebration trip",
            "High-intent nightlife and hospitality audience",
            "Strong fit for premium brand moments and hosted experiences",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Montreal - Oktoberfest",
          description: "Oktoberfest destination trip with a seasonal college travel audience.",
          valuePerEvent: "1,500+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Oktoberfest destination trip",
            "Seasonal college travel and nightlife audience",
            "Strong fit for beverage, apparel, and travel activations",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
        {
          name: "Custom Destination",
          description: "Choose-your-own destination program built around the sponsor's target campuses and travel moment.",
          valuePerEvent: "Varies",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail: "Event sponsorship runs from $1,000 to $150,000.",
          presentingDetail: "Event sponsorship runs from $1,000 to $150,000. The quote is custom, based on campuses and scope.",
          highlights: [
            "Custom destination planning",
            "Sponsor can align markets to priority campuses and audiences",
            "Flexible trip format for travel, hospitality, and experiential partners",
            "Brand visibility can be packaged across any or all of these trips",
          ],
        },
      ],
    },{
      id: "zmm-events",
      title: "ZMM Events",
      intro: "Flagship event sponsorships with clear reach and pricing.",
      items: [
        {
          name: "Night School Tour",
          description: "The national college nightlife tour, currently planned around 15,000 attendees across confirmed fall markets.",
          valuePerEvent: "15,000",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          highlights: [
            "15,000 planned attendees across confirmed fall markets",
            "Tour-style programming across student markets",
            "Brand presence in event marketing and on-site moments",
          ],
        },
        {
          name: "HOMETURF (Super Bowl weekend)",
          description: "The Super Bowl weekend flagship.",
          valuePerEvent: "5,000+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          highlights: [
            "Super Bowl weekend cultural moment",
            "Large-format event audience",
            "Premium brand placement opportunity",
          ],
        },
        {
          name: "Hells Gala",
          description: "A signature themed gala event.",
          valuePerEvent: "1,500+",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          highlights: [
            "High-design themed experience",
            "Curated nightlife audience",
            "Content-friendly brand integration",
          ],
        },
        {
          name: "CRNVL",
          description: "A two-day Mardi Gras 2027 carnival-themed festival with house DJs on one day, a bass DJ on the other, actors, brand activations, and carnival games.",
          valuePerEvent: "12,000",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: EVENT_SPONSORSHIP_RANGE,
          baseDetail:
            "Base sponsorship includes brand presence inside the CRNVL festival footprint with activation opportunities scoped around the sponsor's goals.",
          presentingDetail:
            "Presenting/title sponsorship positions the brand as the lead partner across the full two-day CRNVL Mardi Gras festival experience.",
          eventDate: "Mardi Gras 2027",
          highlights: [
            "12,000 total attendees expected across two days",
            "Two-day music format: house DJs one day and a bass DJ the other",
            "Carnival-themed environment with actors, games, and immersive production",
            "Built for brand activations, sampling, hospitality, and content capture",
          ],
        },
      ],
    },{
      id: "thaw-out",
      title: "Thaw Out Music Festival",
      intro:
        "Four spring festival markets with the same clean sponsorship structure in every city.",
      positioning:
        "An independent, grassroots college festival built around campus culture - artists, top student-athletes in VIP sections, brands, and the student body. It is not a school-sanctioned event and carries no university affiliation; it's a cultural moment embedded in the college town. Brands buy in to become part of the single day students remember from their college years - presence and authenticity, not just impressions.",
      seasonBundle: {
        intro: "Own the whole spring season across all four 2027 markets.",
        tiers: [
          { name: "Presenting - full season", price: EVENT_SPONSORSHIP_RANGE },
          { name: "Title - full season", price: EVENT_SPONSORSHIP_RANGE },
          { name: "Founder - full season", price: EVENT_SPONSORSHIP_RANGE },
        ],
        note: "A full-season quote still falls in the $1,000 to $150,000 event sponsorship range. The quote is custom, based on campuses and scope.",
      },
      proof: {
        heading: "Why Thaw Out works",
        intro:
          "The diligence a brand asks for before writing a check - reach, audience, on-site consumption, and repeat sponsors. Every figure traces to Thaw Out's own reporting; estimates are labeled as such.",
        reachStats: [
          { value: "15M", label: "Impressions per season" },
          { value: "15,000", label: "Email subscribers" },
          { value: "1,000+", label: "Avg. likes per post" },
          { value: "32,000", label: "Attendees across four 2027 markets" },
        ],
        giveawayBenchmark: "Giveaway engagement benchmark: ~10K comments · 300K views · 6K likes.",
        audience: {
          intro: "Gen-Z college students are the primary demographic.",
          stats: [
            { value: "73%", label: "Ages 21–25" },
            { value: "53%", label: "Female" },
          ],
          notes: [
            "Parent-backed disposable income",
            "Peer-to-peer social drivers - campus culture leaders and trendsetters",
          ],
        },
        viral: {
          body: "Miami XO's first-ever live performance at Thaw Out became a global organic viral moment across Instagram, TikTok, X, and Facebook. Tens of millions of views are documented.",
          label: "Estimated 100M+ total impressions (unverified estimate)",
        },
        consumption: {
          intro: "Brands don't just get seen here - product moves.",
          totalDrinks: "16,334",
          revenue: "≈ $200K",
          byProduct: [
            { name: "Michelob Ultra 16oz", cases: 208 },
            { name: "Happy Dad", cases: 125 },
            { name: "Lime Rita 16oz", cases: 114 },
            { name: "Mango Rita 16oz", cases: 103 },
            { name: "Hoop Tea 16oz", cases: 78 },
            { name: "SW Hazy IPA", cases: 53 },
          ],
        },
        caseStudies: [
          {
            brand: "Red Bull",
            body: "A major financial commitment and infrastructure partnership - enterprise-level validation of the festival's reach.",
          },
          {
            brand: "Happy Dad",
            body: "Sponsored, placed product organically with influential campus figures, sold 125 cases in Knoxville alone in 2026, and returned the following year. They came for relationships, not awareness - the repeat buy is the proof.",
          },
        ],
        talent: {
          intro: "A funded festival booking real talent. Past performers include:",
          performers: ["DaBaby", "Waka Flocka", "Big X Tha Plug", "Acraze", "Sidepiece", "Bunt", "Xandra"],
        },
        athletes:
          "Every market features that school's most recognizable athletes in dedicated VIP sections - campus icons visible to the whole crowd. For sponsors: product lands organically with the most influential people on campus, athletes can appear on stage during sponsor moments for content capture, and it requires no formal endorsement contracts.",
        insights: [],
      },
      gallery: {
        dir: "/images/thaw-out",
        files: [
          "thaw-out-01.jpg",
          "thaw-out-02.jpg",
          "thaw-out-03.jpg",
          "thaw-out-04.jpg",
          "thaw-out-05.jpg",
          "thaw-out-06.jpg",
          "thaw-out-07.jpg",
        ],
        alt: "Sponsor activation at Thaw Out Music Festival",
      },
      items: [
        thawMarket("Morgantown, WV", "April 3, 2027", "Mylan Park", "thaw-out-01.jpg"),
        thawMarket("Iowa City, IA", "April 10, 2027", "Iowa Fairgrounds", "thaw-out-03.jpg"),
        thawMarket("Boone, NC", "April 24, 2027", "High Country Fairgrounds", "thaw-out-05.jpg"),
        thawMarket("Knoxville, TN", "May 1, 2027", "World's Fair Park", "thaw-out-07.jpg"),
      ],
    },{
      id: "venues",
      title: "Venues",
      intro: "Year-long venue sponsorships built around repeat in-person traffic.",
      items: [
        {
          name: "The Village - Raleigh, NC",
          description:
            "One of Raleigh's highest-volume nightlife destinations in the Glenwood South Entertainment District - built for concerts, activations, celebrity appearances, and experiential events.",
          valuePerEvent: "1,000–4,000",
          basePackage: EVENT_SPONSORSHIP_RANGE,
          presentingSponsor: "Custom quote",
          baseDetail:
            "Event sponsorship runs from $1,000 to $150,000: product placement and logo placement on flyers for one year, plus activations at 3 shows per year.",
          presentingDetail:
            "Activations all year at every event, social-media insight guarantees, content deliverables, logo placement at the venue entrance or above artists while they perform, and more.",
          highlights: [
            "Estimated year-long in-person impressions: 300,000+ annual guest visits",
            "21–35 core demographic",
            "12.6K+ Instagram followers @villageraleigh",
            "Weekly unique patrons: Thu 1,000–1,500 · Fri 2,000–2,500 · Sat 3,000–4,000",
            "Past talent includes Waka Flocka Flame, DaBaby, Riff Raff, Xandra, Shwayze, Sons of Paradise, Beach Fly, and more",
          ],
          contact: {
            name: "John Zimmerman",
            role: "Operating Partner, The Village · Founder, Milkman Promotions",
            email: "john@thevillageraleigh.com",
            phone: "720-202-3873",
          },
        },
      ],
    },],
};

// ─────────────────────────────────────────────────────────────────────────────
// AMBASSADOR JOB PORTAL - editable job board. Edit comp/slots/copy here; the
// portal renders from this. Slot counts, signups and submissions are held in
// local state for the prototype (see src/lib/portal.ts).
// ─────────────────────────────────────────────────────────────────────────────
export type Job = {
  slug: string;
  brand: string;
  title: string;
  category: "Events" | "Brand Ambassadors";
  compensation: { cash: string; product: string };
  slotsTotal: number;
  slotsFilled: number;
  description: string;
  requirements: string[];
  deliverables: string[];
  deadline: string;
  status: "open" | "closed";
};

export const jobs: Job[] = [
  {
    slug: "whoosh-campus-tabling",
    brand: "Whoosh",
    title: "Campus tabling & flyer drop",
    category: "Events",
    compensation: { cash: "Paid hourly", product: "One month of product free" },
    slotsTotal: 2,
    slotsFilled: 0,
    description:
      "Run a table on campus for Whoosh (peptide / wellness) and hand out flyers to wellness-focused students. Great for students who love health, fitness, and meeting people.",
    requirements: [
      "Wellness-focused students preferred",
      "Set up and staff a table in a high-traffic campus spot",
      "Hand out Whoosh flyers and talk up the product",
      "Drive 70 QR code scans per person",
    ],
    deliverables: [
      "Photos and/or video of your table setup and activity",
      "Screenshot of your QR scan count (70+ per person)",
    ],
    deadline: "Rolling",
    status: "open",
  },
  {
    slug: "whoosh-ugc-creator",
    brand: "Whoosh",
    title: "UGC creator (Instagram + TikTok)",
    category: "Brand Ambassadors",
    compensation: { cash: "Quoted per campaign", product: "One month of product free" },
    slotsTotal: 10,
    slotsFilled: 0,
    description:
      "Create and post an original UGC video promoting Whoosh on both Instagram and TikTok. Authentic, on-brand, and disclosed as #ad.",
    requirements: [
      "Create an original UGC video promoting Whoosh",
      "Post it on BOTH Instagram and TikTok",
      "Tag as #ad / #sponsored per FTC guidelines",
    ],
    deliverables: [
      "Live link to your Instagram post",
      "Live link to your TikTok post",
    ],
    deadline: "Rolling",
    status: "open",
  },
  {
    // Sample job (placeholder brand) - partially filled to demo the slot-counter state.
    slug: "sample-campus-sampling",
    brand: "Sample Brand",
    title: "Product sampling at a campus event",
    category: "Brand Ambassadors",
    compensation: { cash: "Paid hourly", product: "Free samples" },
    slotsTotal: 2,
    slotsFilled: 1,
    description:
      "Sample job (placeholder) shown to demonstrate a partially-filled slot state. Hand out product samples at a campus event and collect sign-ups.",
    requirements: [
      "Hand out product samples at a campus event",
      "Collect sign-ups at the table",
    ],
    deliverables: ["Photos of the sampling activation"],
    deadline: "Rolling",
    status: "open",
  },
];

export function getJob(slug: string): Job | undefined {
  return jobs.find((j) => j.slug === slug);
}

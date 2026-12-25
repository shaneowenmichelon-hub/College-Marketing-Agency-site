import Link from "next/link";
import { CalendarHeart } from "lucide-react";
import { ArticleTable } from "@/components/article/ArticleTable";
import { ArticleShortAnswer } from "@/components/insights/ArticleShortAnswer";
import { ServicePage } from "@/components/services/ServicePage";
import { EventSponsorships } from "@/components/EventSponsorships";
import { getStat, pricing } from "@/site.config";
import { EVENTS_DESCRIPTION, EVENTS_TITLE_LEAD, pageMetadata } from "@/lib/seo";

const EVENT_PACKAGE = pricing.events.range;

const EVENTS_SHORT_ANSWER = `Collegiate Agency offers end-to-end brand activation programs for colleges and universities. Scope and concept, permits and logistics, trained on-site staff, and a content and results recap cover Welcome Week, tailgates, sampling, pop-ups, Greek and club sponsorships, and custom builds. Event sponsorship runs from ${EVENT_PACKAGE}.`;

export const metadata = pageMetadata({
  title: EVENTS_TITLE_LEAD,
  description: EVENTS_DESCRIPTION,
  path: "/services/events",
});

export default function EventsPage() {
  return (
    <ServicePage
      slug="events"
      icon={CalendarHeart}
      eyebrow="Events"
      title="Campus activations students actually show up for."
      intro="We plan, staff, and run custom activations on campus - from the first permit to the post-event recap. You get a moment students remember and content that keeps working after everyone goes home."
      overview={[
        "An event is the fastest way to turn a brand into an experience. We design activations around the moments students already care about - move-in, game day, finals, the first warm week of spring - so your brand shows up where the energy already is.",
        "Every activation is planned, staffed, and executed by our team. We handle the logistics, permits, product, and people on the ground, then hand you the assets and the numbers afterward.",
      ]}
      tacticsHeading="Ways we activate on campus."
      tactics={[
        {
          title: "Welcome Week takeovers",
          body: "Own the busiest two weeks of the year, when students are forming new habits and open to trying something.",
        },
        {
          title: "Tailgates & sampling",
          body: "Meet students where the crowd already is - game days, tailgate lots, and big campus gatherings.",
        },
        {
          title: "Pop-up activations",
          body: "High-design, high-energy pop-ups that create a line, a photo, and a story worth posting.",
        },
        {
          title: "Greek & student-club sponsorships",
          body: "Partner with the orgs that set the social calendar and reach students through people they already follow.",
        },
        {
          title: "Product sampling & experiential",
          body: "Put the product in students' hands with a moment built around trying it, not just taking it.",
        },
        {
          title: "Custom builds",
          body: "Have something bigger in mind? We scope, design, and produce one-off concepts from scratch.",
        },
      ]}
      processHeading="How we run an event."
      steps={[
        { title: "Scope & concept", body: "We align on the goal, the audience, and a concept that fits the campus." },
        { title: "Permits & logistics", body: "We handle approvals, vendors, product, and site logistics so nothing stalls." },
        { title: "Staff & execute", body: "Trained student staff run the activation on the ground, on-brand and on-time." },
        { title: "Capture & report", body: "We capture content throughout and hand back assets plus a results recap." },
      ]}
      proof={[
        { value: "150+", label: "activations run" },
        { value: getStat("studentsReached"), label: "students reached" },
        { value: getStat("campuses"), label: "campuses" },
      ]}
      afterHero={
        <>
          <ArticleShortAnswer text={EVENTS_SHORT_ANSWER} />
          <h2 className="mt-10 font-display text-2xl font-bold text-ink sm:text-3xl">
            What an end-to-end campus event includes.
          </h2>
          <ArticleTable
            block={{
              type: "table",
              caption: "What campus event marketing includes, and how the package is scoped",
              columns: ["What's included", "What it covers", "How it is scoped"],
              rows: [
                [
                  "Event package",
                  "Scope and concept, permits and logistics, on-site staff, content, and a results recap, from a single activation to a full presenting sponsorship",
                  EVENT_PACKAGE,
                ],
                [
                  "Scope and concept",
                  "The goal, the audience, and a concept that fits the campus",
                  "Included in the event package",
                ],
                [
                  "Permits and logistics",
                  "Approvals, vendors, product, and site logistics",
                  "Included in the event package",
                ],
                [
                  "Staff and execute",
                  "Trained student staff on the ground",
                  "Included in the event package",
                ],
                [
                  "Capture and report",
                  "Content throughout, plus the assets and a results recap",
                  "Included in the event package",
                ],
                [
                  "Welcome Week takeover",
                  "The two weeks when students are forming new habits",
                  "Included in the event package",
                ],
                [
                  "Tailgates and sampling",
                  "Game days, tailgate lots, and campus gatherings",
                  "Included in the event package",
                ],
                [
                  "Pop-up activation",
                  "A pop-up built to create a line, a photo, and a story",
                  "Included in the event package",
                ],
                [
                  "Greek and student-club sponsorship",
                  "A partnership with the orgs that set the social calendar",
                  "Included in the event package",
                ],
                [
                  "Product sampling",
                  "A moment built around trying the product, not just taking it",
                  "Included in the event package",
                ],
                [
                  "Custom build",
                  "A one-off concept scoped, designed, and produced",
                  "Included in the event package",
                ],
              ],
            }}
          />
          <p className="max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)]">
            Festival sponsorship activations are covered in the{" "}
            <Link href="/insights/college-festival-sponsorship" className="font-semibold text-accent">
              college festival sponsorship
            </Link>{" "}
            guide. A staffed sponsorship Collegiate Agency ran is the{" "}
            <Link
              href="/work/nutrl-night-school-tour-product-placement"
              className="font-semibold text-accent"
            >
              NÜTRL Night School Tour case study
            </Link>
            .
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)]">
            Event buyers comparing{" "}
            <Link href="/insights/college-sports-marketing-agency" className="font-semibold text-accent">
              college sports event marketing
            </Link>
            , a{" "}
            <Link href="/insights/college-marketing-agency" className="font-semibold text-accent">
              college marketing agency
            </Link>
            ,{" "}
            <Link href="/insights/campus-brand-activation-agency" className="font-semibold text-accent">
              on-campus activation
            </Link>
            , or a{" "}
            <Link href="/insights/campus-product-launch" className="font-semibold text-accent">
              campus brand rollout
            </Link>{" "}
            should use those owner guides. Brands comparing{" "}
            <Link href="/insights/college-event-sponsorship" className="font-semibold text-accent">
              ncaa event sponsorship opportunities
            </Link>{" "}
            can use the sponsorship guide. A published campus-night takeover is the{" "}
            <Link
              href="/work/beatbox-austin-takeover-camp-on-west"
              className="font-semibold text-accent"
            >
              BeatBox Austin takeover at CAMP on West case study
            </Link>
            .
          </p>
        </>
      }
      afterTactics={<EventSponsorships />}
    />
  );
}

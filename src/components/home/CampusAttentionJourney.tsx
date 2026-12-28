import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/SectionHeading";

const moments = [
  {
    title: "They see it at a campus event",
    body: "A student walks into a welcome-week show or a sponsored night and sees the product on the bar, the table, or the stage.",
  },
  {
    title: "Someone they know is holding it",
    body: "An ambassador from their campus hands it over, talks through it, and makes the brand feel local.",
  },
  {
    title: "They try it",
    body: "Product placement puts the item in a Greek house, a club, or a sampling moment where students already gather.",
  },
  {
    title: "They post it",
    body: "The night turns into a story, a photo, or a group chat. Friends see the same brand the next day.",
  },
  {
    title: "The brand is already familiar",
    body: "By the time they shop, sign up, or pick a drink, the name has shown up more than once in places they trust.",
  },
];

export function CampusAttentionJourney() {
  return (
    <Section tone="muted" id="campus-attention-journey">
      <SectionHeading
        title="How a brand gets remembered on campus."
        intro="Students buy what keeps showing up. Collegiate Agency stacks events, ambassadors, and product placement so the same brand appears in the rooms, friend groups, and feeds they already use."
      />
      <ol className="mt-10 divide-y divide-[color:var(--border-on-light)] border-y border-[color:var(--border-on-light)]">
        {moments.map((moment) => (
          <li key={moment.title} className="grid gap-2 py-6 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-10">
            <h3 className="font-display text-xl font-bold text-ink">{moment.title}</h3>
            <p className="text-base leading-relaxed text-[color:var(--muted-on-light)]">{moment.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

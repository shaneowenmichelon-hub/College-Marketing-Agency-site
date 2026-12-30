import { ArticleTable } from "@/components/article/ArticleTable";
import { EVENT_SPONSORSHIP_RANGE, getStat } from "@/site.config";

export function ComparisonTable() {
  const ambassadors = getStat("ambassadors");
  const campuses = getStat("campuses");

  return (
    <ArticleTable
      block={{
        type: "table",
        caption: "Why Collegiate Agency, compared with other agencies and doing it in-house",
        columns: ["What's included", "Collegiate Agency", "Other agencies", "DIY / in-house"],
        rows: [
          [
            "Who runs the work",
            "One team for events, ambassadors, and product placement",
            "Scope and campus coverage vary by shop",
            "Your team books venues, recruits students, and staffs the day",
          ],
          [
            "Student network",
            `${ambassadors} student ambassadors across ${campuses} campuses`,
            "Often recruited for each campaign",
            "You recruit, screen, and train",
          ],
          [
            "Time to launch",
            "7 days from a signed SOW to boots on the ground",
            "Varies by agency",
            "Depends on internal bandwidth",
          ],
          [
            "Quote timing",
            "Within 1 business day",
            "Varies",
            "Internal planning cycle",
          ],
          [
            "Event sponsorship",
            EVENT_SPONSORSHIP_RANGE,
            "Varies",
            "Venue, staffing, and vendor costs sit with your team",
          ],
          [
            "Ambassadors and placement",
            "Custom quote based on campuses and scope",
            "Varies",
            "Staff time plus student pay",
          ],
        ],
      }}
    />
  );
}

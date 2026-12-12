import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import { readDoc } from "@/lib/ambassadors/persist";
import { campusTargetLabel } from "@/lib/ambassadors/campuses";
import { formatPay } from "@/lib/ambassadors/messages";
import { AdminNav, Flash, Pill, queryValue, statusLabel, toneFor } from "@/components/ambassadors/bits";
import { CampaignEditor } from "@/components/ambassadors/CampaignEditor";

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard/login?next=/dashboard/admin");
  const params = await searchParams;
  const doc = await readDoc();

  return (
    <div>
      <AdminNav current="/dashboard/admin/campaigns" />
      <Flash notice={queryValue(params.notice)} error={queryValue(params.error)} />
      <h1 className="font-display text-4xl font-bold">Campaigns</h1>
      <ul className="mt-4 space-y-3">
        {doc.campaigns.map((campaign) => (
          <li key={campaign.id} className="rounded-[4px] border-2 border-ink bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="mono-label text-[10px]">{campaign.brandName}</p>
                <h2 className="font-display text-2xl font-bold">
                  <Link href={`/dashboard/admin/campaigns/${campaign.id}`} className="underline-offset-2 hover:underline">
                    {campaign.title}
                  </Link>
                </h2>
                <p className="text-sm text-[color:var(--muted-on-light)]">
                  {campusTargetLabel(campaign.campusScope, campaign.campusKeys)} · {formatPay(campaign.payCents)} ·{" "}
                  {doc.applications.filter((application) => application.campaignId === campaign.id).length} applicants
                </p>
              </div>
              <Pill tone={toneFor(campaign.status)}>{statusLabel(campaign.status === "draft" ? "draft" : campaign.status)}</Pill>
            </div>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 font-display text-2xl font-bold">New campaign</h2>
      <div className="mt-3">
        <CampaignEditor />
      </div>
    </div>
  );
}

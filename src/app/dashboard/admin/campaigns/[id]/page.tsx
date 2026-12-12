import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import {
  blastCampaign,
  decideCampaignApplicant,
  markPayoutPaid,
  recordWorkComplete,
  sendStripePayout,
} from "@/lib/ambassadors/actions";
import { readDoc } from "@/lib/ambassadors/persist";
import { formatPay } from "@/lib/ambassadors/messages";
import { applyLink, payoutsEnabled } from "@/lib/ambassadors/env";
import { payoutTransferAllowed } from "@/lib/ambassadors/stripe";
import { formatPhone } from "@/lib/ambassadors/phone";
import { AdminNav, Flash, Pill, queryValue, secondaryButtonClass, statusLabel, toneFor } from "@/components/ambassadors/bits";
import { CampaignEditor } from "@/components/ambassadors/CampaignEditor";
import { ConfirmForm } from "@/components/ambassadors/ConfirmForm";
import { CopyLink } from "@/components/ambassadors/CopyLink";

export default async function CampaignAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard/login?next=/dashboard/admin");
  const { id } = await params;
  const query = await searchParams;
  const doc = await readDoc();
  const campaign = doc.campaigns.find((row) => row.id === id);
  if (!campaign) notFound();
  const applications = doc.applications.filter((application) => application.campaignId === id);
  const payoutGate = payoutTransferAllowed();
  const texts = doc.messages.filter((message) => message.campaignId === id).length;

  return (
    <div>
      <AdminNav current="/dashboard/admin/campaigns" />
      <Flash notice={queryValue(query.notice)} error={queryValue(query.error)} />
      <p className="mono-label text-[11px] text-[color:var(--muted-on-light)]">{campaign.brandName}</p>
      <h1 className="font-display text-4xl font-bold">{campaign.title}</h1>
      <p className="mt-2 text-sm">
        <Pill tone={toneFor(campaign.status)}>{campaign.status === "draft" ? "Hidden draft" : statusLabel(campaign.status)}</Pill>
        <span className="ml-2">Pay {formatPay(campaign.payCents)}</span>
        <span className="ml-2 text-[color:var(--muted-on-light)]">{texts} texts logged</span>
      </p>

      <section className="mt-6">
        <h2 className="font-display text-2xl font-bold">Edit</h2>
        <div className="mt-3">
          <CampaignEditor campaign={campaign} />
        </div>
      </section>

      <section className="mt-8 rounded-[4px] border-2 border-ink bg-white p-4">
        <h2 className="font-display text-2xl font-bold">Text blast</h2>
        <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
          Texts every approved ambassador on the selected campuses. Hidden drafts cannot be texted.
        </p>
        <div className="mt-3">
          <ConfirmForm action={blastCampaign.bind(null, campaign.id)} message={`Text approved ambassadors about ${campaign.brandName}?`}>
            <button type="submit" className={secondaryButtonClass}>
              Text approved ambassadors
            </button>
          </ConfirmForm>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold">Public apply link</h2>
        <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
          Sends people to the normal application with source apply-link. It does not publish this campaign.
        </p>
        <div className="mt-3 max-w-xl">
          <CopyLink url={applyLink(campaign.id)} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold">Applicants</h2>
        <div className="mt-3 space-y-3">
          {applications.map((application) => {
            const ambassador = doc.ambassadors.find((row) => row.id === application.ambassadorId);
            if (!ambassador) return null;
            const payout = doc.payouts.find((row) => row.applicationId === application.id);
            return (
              <article key={application.id} className="rounded-[4px] border-2 border-ink bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-bold">{ambassador.fullName}</h3>
                    <p className="text-sm text-[color:var(--muted-on-light)]">
                      {ambassador.campusLabel} · {formatPhone(ambassador.phone)}
                    </p>
                  </div>
                  <Pill tone={toneFor(application.status)}>{statusLabel(application.status)}</Pill>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {application.status !== "selected" ? (
                    <form action={decideCampaignApplicant.bind(null, application.id, campaign.id, "selected")}>
                      <button type="submit" className={secondaryButtonClass}>
                        Select
                      </button>
                    </form>
                  ) : null}
                  {application.status !== "not_selected" ? (
                    <form action={decideCampaignApplicant.bind(null, application.id, campaign.id, "not_selected")}>
                      <button type="submit" className={secondaryButtonClass}>
                        Decline
                      </button>
                    </form>
                  ) : null}
                </div>
                {application.status === "selected" ? (
                  <div className="mt-3 border-t-2 border-ink pt-3 text-sm">
                    <p>
                      Ledger: {payout ? `${payout.status} · ${formatPay(payout.amountCents)}${payout.method ? ` · ${payout.method}` : ""}` : "Not recorded"}
                      {ambassador.stripeOnboarded ? " · Payout account connected" : " · No payout account yet"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <form action={recordWorkComplete.bind(null, application.id, campaign.id)}>
                        <button type="submit" className={secondaryButtonClass}>
                          Mark work complete
                        </button>
                      </form>
                      {payout && payout.status === "owed" ? (
                        <form action={markPayoutPaid.bind(null, payout.id, campaign.id)}>
                          <button type="submit" className={secondaryButtonClass}>
                            Mark paid in ledger
                          </button>
                        </form>
                      ) : null}
                      {payout && payout.status === "owed" && payoutsEnabled() ? (
                        <ConfirmForm
                          action={sendStripePayout.bind(null, payout.id, campaign.id)}
                          message={`Send a Stripe test transfer of ${formatPay(payout.amountCents)} to ${ambassador.fullName}?`}
                        >
                          <button type="submit" className={secondaryButtonClass} disabled={!payoutGate.ok}>
                            Pay out with Stripe
                          </button>
                        </ConfirmForm>
                      ) : null}
                    </div>
                    {!payoutGate.ok ? <p className="mt-2 text-xs text-[color:var(--muted-on-light)]">{payoutGate.reason}</p> : null}
                  </div>
                ) : null}
              </article>
            );
          })}
          {applications.length === 0 ? <p className="text-sm">No applicants yet.</p> : null}
        </div>
      </section>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import { applyForCampaign, startPayoutOnboarding } from "@/lib/ambassadors/actions";
import { campaignsForAmbassador } from "@/lib/ambassadors/doc";
import { readDoc } from "@/lib/ambassadors/persist";
import { formatPay } from "@/lib/ambassadors/messages";
import { campusTargetLabel } from "@/lib/ambassadors/campuses";
import { TO_BE_CONFIRMED } from "@/lib/ambassadors/types";
import { Flash, Pill, queryValue, secondaryButtonClass, statusLabel, submitClass, toneFor } from "@/components/ambassadors/bits";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/dashboard/login");
  const params = await searchParams;
  const doc = await readDoc();
  const ambassador = session.ambassadorId ? doc.ambassadors.find((row) => row.id === session.ambassadorId) : null;
  const focus = queryValue(params.campaign);

  return (
    <div className="mx-auto max-w-lg">
      <Flash notice={queryValue(params.notice)} error={queryValue(params.error)} />
      <h1 className="font-display text-4xl font-bold">
        {ambassador ? `Hi ${ambassador.fullName.split(" ")[0]}` : "Ambassador portal"}
      </h1>
      {session.role === "admin" ? (
        <p className="mt-3 text-sm">
          <Link href="/dashboard/admin" className="font-bold underline">
            Open the admin pipeline
          </Link>
        </p>
      ) : null}
      {!ambassador ? (
        <p className="mt-4 text-sm text-[color:var(--muted-on-light)]">
          We don&apos;t have an ambassador application for this number yet. Apply at{" "}
          <Link href="/become-an-ambassador" className="font-bold underline">
            become an ambassador
          </Link>
          .
        </p>
      ) : null}
      {ambassador && ambassador.status !== "approved" ? (
        <section className="mt-5 rounded-[4px] border-2 border-ink bg-white p-5 shadow-[6px_6px_0_var(--ink)]">
          <Pill tone={toneFor(ambassador.status)}>{statusLabel(ambassador.status)}</Pill>
          <p className="mt-3 text-sm">
            An admin reviews every application. You&apos;ll get a text here when you&apos;re approved, and then campus campaigns show up on this page.
          </p>
        </section>
      ) : null}
      {ambassador?.status === "approved" ? (
        <>
          <section className="mt-5 rounded-[4px] border-2 border-ink bg-white p-4">
            <p className="mono-label text-[10px] text-[color:var(--muted-on-light)]">Payouts</p>
            <p className="mt-1 text-sm">
              {ambassador.stripeOnboarded
                ? "Payout account connected."
                : "Connect a payout account so we can pay you after a campaign."}
            </p>
            <form action={startPayoutOnboarding} className="mt-3">
              <button type="submit" className={secondaryButtonClass}>
                {ambassador.stripeOnboarded ? "Update payout account" : "Set up payouts"}
              </button>
            </form>
          </section>
          <h2 className="mt-8 font-display text-2xl font-bold">Campaigns on {ambassador.campusLabel}</h2>
          <p className="mt-1 text-sm text-[color:var(--muted-on-light)]">Open on your campus, plus any campaign open to every campus.</p>
          <div className="mt-4 space-y-4">
            {campaignsForAmbassador(doc, ambassador.id).map(({ campaign, application }) => {
              const pay = formatPay(campaign.payCents);
              const pending = (value: string) => value === TO_BE_CONFIRMED || value.toLowerCase().includes("to be confirmed");
              return (
                <article
                  key={campaign.id}
                  id={campaign.id}
                  className={`rounded-[4px] border-2 border-ink bg-white p-4 shadow-[6px_6px_0_var(--ink)] ${
                    focus === campaign.id ? "outline outline-4 outline-offset-2 outline-accent" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {campaign.brandLogoUrl ? (
                      // Admin-supplied https logos are not in the image allow-list.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={campaign.brandLogoUrl} alt={`${campaign.brandName} logo`} className="h-12 w-12 border-2 border-ink object-contain" />
                    ) : (
                      <span aria-hidden className="grid h-12 w-12 place-items-center border-2 border-ink bg-[color:var(--accent-2)] font-display text-lg font-bold">
                        {campaign.brandName.slice(0, 1)}
                      </span>
                    )}
                    <div>
                      <p className="mono-label text-[10px]">{campaign.brandName}</p>
                      <h3 className="font-display text-xl font-bold leading-tight">{campaign.title}</h3>
                    </div>
                  </div>
                  {campaign.summary ? <p className="mt-3 text-sm">{campaign.summary}</p> : null}
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="mono-label text-[10px] text-[color:var(--muted-on-light)]">Pay</dt>
                      <dd className={pending(pay) ? "text-[color:var(--muted-on-light)]" : "font-bold"}>{pay}</dd>
                    </div>
                    <div>
                      <dt className="mono-label text-[10px] text-[color:var(--muted-on-light)]">When</dt>
                      <dd className={pending(campaign.dateLabel) ? "text-[color:var(--muted-on-light)]" : ""}>{campaign.dateLabel}</dd>
                    </div>
                    <div>
                      <dt className="mono-label text-[10px] text-[color:var(--muted-on-light)]">Campus</dt>
                      <dd>{campusTargetLabel(campaign.campusScope, campaign.campusKeys)}</dd>
                    </div>
                    <div>
                      <dt className="mono-label text-[10px] text-[color:var(--muted-on-light)]">Apply by</dt>
                      <dd className={pending(campaign.applyByLabel) ? "text-[color:var(--muted-on-light)]" : ""}>{campaign.applyByLabel}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="mono-label text-[10px] text-[color:var(--muted-on-light)]">Deliverables</dt>
                      <dd className={pending(campaign.deliverables) ? "text-[color:var(--muted-on-light)]" : ""}>{campaign.deliverables}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="mono-label text-[10px] text-[color:var(--muted-on-light)]">Workflow</dt>
                      <dd className={pending(campaign.workflow) ? "text-[color:var(--muted-on-light)]" : ""}>{campaign.workflow}</dd>
                    </div>
                  </dl>
                  <div className="mt-4">
                    {application ? (
                      <Pill tone={toneFor(application.status)}>{statusLabel(application.status)}</Pill>
                    ) : campaign.status === "live" ? (
                      <form action={applyForCampaign.bind(null, campaign.id)}>
                        <button type="submit" className={submitClass}>
                          Apply
                        </button>
                      </form>
                    ) : (
                      <Pill>Closed</Pill>
                    )}
                  </div>
                </article>
              );
            })}
            {campaignsForAmbassador(doc, ambassador.id).length === 0 ? (
              <p className="rounded-[4px] border-2 border-dashed border-ink bg-white p-5 text-sm">
                No open campaigns on {ambassador.campusLabel} right now. We&apos;ll text you when one is.
              </p>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}

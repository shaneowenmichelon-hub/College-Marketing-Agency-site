import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import { decideApplicant } from "@/lib/ambassadors/actions";
import { readDoc, storeDriver } from "@/lib/ambassadors/persist";
import { aiConfigured } from "@/lib/ambassadors/ai-score";
import { devCodeVisible, twilioMessagingConfigured } from "@/lib/ambassadors/sms";
import { stripeConfigured } from "@/lib/ambassadors/stripe";
import { payoutsEnabled } from "@/lib/ambassadors/env";
import { formatPhone } from "@/lib/ambassadors/phone";
import type { ApplicantStatus } from "@/lib/ambassadors/types";
import { AdminNav, Flash, Pill, queryValue, secondaryButtonClass, statusLabel, toneFor } from "@/components/ambassadors/bits";

const filters: { id: string; label: string; statuses: ApplicantStatus[] | null }[] = [
  { id: "review", label: "Needs review", statuses: ["applied", "questionnaire_sent", "questionnaire_done"] },
  { id: "approved", label: "Approved", statuses: ["approved"] },
  { id: "waitlist", label: "Waitlist", statuses: ["waitlisted"] },
  { id: "all", label: "All", statuses: null },
];

export default async function AdminPipelinePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard/login?next=/dashboard/admin");
  const params = await searchParams;
  const filter = filters.find((item) => item.id === queryValue(params.view)) ?? filters[0];
  const doc = await readDoc();
  const rows = doc.ambassadors
    .filter((ambassador) => !filter.statuses || filter.statuses.includes(ambassador.status))
    .sort((a, b) => (b.aiScore ?? -1) - (a.aiScore ?? -1) || b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div>
      <AdminNav current="/dashboard/admin" />
      <Flash notice={queryValue(params.notice)} error={queryValue(params.error)} />
      <h1 className="font-display text-4xl font-bold">Pipeline</h1>
      <p className="mt-2 max-w-2xl text-sm text-[color:var(--muted-on-light)]">
        The score is a recommendation. You approve everyone. Store: {storeDriver()}. Texts:{" "}
        {twilioMessagingConfigured() ? "Twilio" : "stub"}. Scores: {aiConfigured() ? "AI Gateway" : "checklist until a gateway key is set"}.
        Stripe: {stripeConfigured() ? "connected" : "off"}. Payout button: {payoutsEnabled() ? "enabled" : "ledger only"}.
        {devCodeVisible() ? " OTP codes show on the login screen." : ""}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((item) => (
          <Link
            key={item.id}
            href={item.id === "review" ? "/dashboard/admin" : `/dashboard/admin?view=${item.id}`}
            className={`rounded-[3px] border-2 border-ink px-3 py-2 text-xs font-bold uppercase ${
              filter.id === item.id ? "bg-ink text-white" : "bg-white"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="mt-5 space-y-4">
        {rows.map((ambassador) => (
          <article key={ambassador.id} className="rounded-[4px] border-2 border-ink bg-white p-4 shadow-[4px_4px_0_var(--ink)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">{ambassador.fullName}</h2>
                <p className="text-sm text-[color:var(--muted-on-light)]">
                  {ambassador.campusLabel} · Class of {ambassador.gradYear} · {formatPhone(ambassador.phone)} · {ambassador.email}
                </p>
                <p className="mt-1 text-sm">
                  IG @{ambassador.instagram || "—"} ({ambassador.igFollowers ?? "—"}) · TikTok @{ambassador.tiktok || "—"} (
                  {ambassador.ttFollowers ?? "—"})
                </p>
                <p className="text-sm">
                  Greek: {ambassador.greekOrg || "—"} · Clubs: {ambassador.clubs || "—"} · Source: {ambassador.source}
                  {ambassador.sourceTag ? ` (${ambassador.sourceTag})` : ""}
                </p>
              </div>
              <div className="text-right">
                <Pill tone={toneFor(ambassador.status)}>{statusLabel(ambassador.status)}</Pill>
                <p className="mt-2 font-display text-3xl font-bold">{ambassador.aiScore ?? "—"}</p>
                <p className="mono-label text-[10px] text-[color:var(--muted-on-light)]">
                  {ambassador.aiMode === "model" ? "Model score" : ambassador.aiMode === "checklist" ? "Checklist score" : "Not scored"}
                  {ambassador.aiRecommendation ? ` · ${ambassador.aiRecommendation}` : ""}
                </p>
              </div>
            </div>
            {ambassador.aiRationale ? <p className="mt-3 text-sm">{ambassador.aiRationale}</p> : null}
            {ambassador.answers.length ? (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-bold">Answers</summary>
                <dl className="mt-2 space-y-2">
                  {ambassador.answers.map((answer) => (
                    <div key={answer.id}>
                      <dt className="text-xs font-bold">{answer.prompt}</dt>
                      <dd className="text-sm">{answer.answer}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              {ambassador.status !== "approved" ? (
                <form action={decideApplicant.bind(null, ambassador.id, "approved")}>
                  <button type="submit" className={secondaryButtonClass}>
                    Approve
                  </button>
                </form>
              ) : null}
              {ambassador.status !== "waitlisted" ? (
                <form action={decideApplicant.bind(null, ambassador.id, "waitlisted")}>
                  <button type="submit" className={secondaryButtonClass}>
                    Waitlist
                  </button>
                </form>
              ) : null}
            </div>
          </article>
        ))}
        {rows.length === 0 ? <p className="text-sm">Nobody in this view yet.</p> : null}
      </div>
    </div>
  );
}

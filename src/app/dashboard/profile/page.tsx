import { redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import { saveProfile } from "@/lib/ambassadors/actions";
import { readDoc } from "@/lib/ambassadors/persist";
import { campusCatalog } from "@/lib/ambassadors/campuses";
import { formatPhone } from "@/lib/ambassadors/phone";
import { Flash, fieldClass, queryValue, submitClass } from "@/components/ambassadors/bits";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session?.ambassadorId) redirect("/dashboard/login");
  const doc = await readDoc();
  const ambassador = doc.ambassadors.find((row) => row.id === session.ambassadorId);
  if (!ambassador) redirect("/dashboard");
  const params = await searchParams;
  const year = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, index) => year + index);
  const owed = doc.payouts.filter((payout) => payout.ambassadorId === ambassador.id && payout.status === "owed");
  const paid = doc.payouts.filter((payout) => payout.ambassadorId === ambassador.id && payout.status === "paid");
  const sum = (rows: typeof owed) => rows.reduce((total, payout) => total + payout.amountCents, 0);

  return (
    <div className="mx-auto max-w-lg">
      <Flash notice={queryValue(params.notice)} error={queryValue(params.error)} />
      <h1 className="font-display text-4xl font-bold">Your profile</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
        Phone {formatPhone(ambassador.phone)} is your login. It can&apos;t be changed here.
      </p>
      <p className="mt-3 text-sm">
        Owed {(sum(owed) / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })} · Paid{" "}
        {(sum(paid) / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}
      </p>
      <form action={saveProfile} className="mt-5 space-y-4 rounded-[4px] border-2 border-ink bg-white p-5 shadow-[6px_6px_0_var(--ink)]">
        <label className="block text-sm font-bold" htmlFor="email">
          School email
        </label>
        <input id="email" name="email" type="email" required defaultValue={ambassador.email} className={fieldClass} />
        <label className="block text-sm font-bold" htmlFor="campus">
          Campus
        </label>
        <input id="campus" name="campus" list="campus-list" required defaultValue={ambassador.campusLabel} className={fieldClass} />
        <datalist id="campus-list">
          {campusCatalog().map((campus) => (
            <option key={campus.key} value={campus.label} />
          ))}
        </datalist>
        <label className="block text-sm font-bold" htmlFor="gradYear">
          Graduation year
        </label>
        <select id="gradYear" name="gradYear" defaultValue={String(ambassador.gradYear)} className={fieldClass}>
          {years.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold" htmlFor="instagram">
              Instagram
            </label>
            <input id="instagram" name="instagram" defaultValue={ambassador.instagram} className={fieldClass} />
          </div>
          <div>
            <label className="block text-sm font-bold" htmlFor="tiktok">
              TikTok
            </label>
            <input id="tiktok" name="tiktok" defaultValue={ambassador.tiktok} className={fieldClass} />
          </div>
          <div>
            <label className="block text-sm font-bold" htmlFor="igFollowers">
              IG followers
            </label>
            <input id="igFollowers" name="igFollowers" inputMode="numeric" defaultValue={ambassador.igFollowers ?? ""} className={fieldClass} />
          </div>
          <div>
            <label className="block text-sm font-bold" htmlFor="ttFollowers">
              TikTok followers
            </label>
            <input id="ttFollowers" name="ttFollowers" inputMode="numeric" defaultValue={ambassador.ttFollowers ?? ""} className={fieldClass} />
          </div>
        </div>
        <label className="block text-sm font-bold" htmlFor="greekOrg">
          Greek organization
        </label>
        <input id="greekOrg" name="greekOrg" defaultValue={ambassador.greekOrg} className={fieldClass} />
        <label className="block text-sm font-bold" htmlFor="clubs">
          Clubs and orgs
        </label>
        <textarea id="clubs" name="clubs" defaultValue={ambassador.clubs} className={fieldClass} rows={3} />
        <label className="block text-sm font-bold" htmlFor="major">
          Major
        </label>
        <input id="major" name="major" defaultValue={ambassador.major} className={fieldClass} />
        <label className="block text-sm font-bold" htmlFor="niche">
          Content niche
        </label>
        <input id="niche" name="niche" defaultValue={ambassador.niche} className={fieldClass} />
        <button type="submit" className={submitClass}>
          Save profile
        </button>
      </form>
    </div>
  );
}

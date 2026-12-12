import { saveCampaign } from "@/lib/ambassadors/actions";
import { campusCatalog } from "@/lib/ambassadors/campuses";
import type { Campaign } from "@/lib/ambassadors/types";
import { fieldClass, submitClass } from "@/components/ambassadors/bits";

function dollars(cents: number | null): string {
  if (cents == null) return "";
  const amount = cents / 100;
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export function CampaignEditor({ campaign }: { campaign?: Campaign }) {
  const selected = new Set(campaign?.campusKeys ?? []);
  return (
    <form action={saveCampaign} className="space-y-4 rounded-[4px] border-2 border-ink bg-white p-4 shadow-[4px_4px_0_var(--ink)]">
      {campaign ? <input type="hidden" name="id" value={campaign.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Brand name
          <input name="brandName" required defaultValue={campaign?.brandName ?? ""} className={`${fieldClass} mt-1`} />
        </label>
        <label className="text-sm font-bold">
          Title
          <input name="title" required defaultValue={campaign?.title ?? ""} className={`${fieldClass} mt-1`} />
        </label>
      </div>
      <label className="block text-sm font-bold">
        Summary
        <textarea name="summary" rows={2} defaultValue={campaign?.summary ?? ""} className={`${fieldClass} mt-1`} />
      </label>
      <label className="block text-sm font-bold">
        Logo URL (https)
        <input name="brandLogoUrl" defaultValue={campaign?.brandLogoUrl ?? ""} placeholder="Leave blank if you don't have one" className={`${fieldClass} mt-1`} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Pay (dollars)
          <input name="payDollars" inputMode="decimal" defaultValue={dollars(campaign?.payCents ?? null)} placeholder="To be confirmed" className={`${fieldClass} mt-1`} />
        </label>
        <label className="text-sm font-bold">
          Slots
          <input name="slots" inputMode="numeric" defaultValue={campaign?.slots ?? ""} placeholder="To be confirmed" className={`${fieldClass} mt-1`} />
        </label>
        <label className="text-sm font-bold">
          Dates
          <input name="dateLabel" defaultValue={campaign?.dateLabel ?? ""} placeholder="To be confirmed" className={`${fieldClass} mt-1`} />
        </label>
        <label className="text-sm font-bold">
          Apply-by label
          <input name="applyByLabel" defaultValue={campaign?.applyByLabel ?? ""} placeholder="To be confirmed" className={`${fieldClass} mt-1`} />
        </label>
        <label className="text-sm font-bold">
          Apply-by date
          <input name="applyBy" type="date" defaultValue={campaign?.applyBy ?? ""} className={`${fieldClass} mt-1`} />
        </label>
        <label className="text-sm font-bold">
          Status
          <select name="status" defaultValue={campaign?.status ?? "draft"} className={`${fieldClass} mt-1`}>
            <option value="draft">Draft — hidden</option>
            <option value="live">Live</option>
            <option value="closed">Closed</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-bold">
        Deliverables
        <textarea name="deliverables" rows={2} defaultValue={campaign?.deliverables ?? ""} placeholder="To be confirmed" className={`${fieldClass} mt-1`} />
      </label>
      <label className="block text-sm font-bold">
        Workflow
        <textarea name="workflow" rows={2} defaultValue={campaign?.workflow ?? ""} placeholder="To be confirmed" className={`${fieldClass} mt-1`} />
      </label>
      <fieldset>
        <legend className="text-sm font-bold">Who can see it</legend>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="radio" name="campusScope" value="all" defaultChecked={campaign?.campusScope === "all"} />
          All campuses
        </label>
        <label className="mt-1 flex items-center gap-2 text-sm">
          <input type="radio" name="campusScope" value="selected" defaultChecked={!campaign || campaign.campusScope === "selected"} />
          Selected campuses
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {campusCatalog().map((campus) => (
            <label key={campus.key} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="campusKeys" value={campus.key} defaultChecked={selected.has(campus.key)} />
              {campus.label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-[color:var(--muted-on-light)]">
        Draft stays hidden from ambassadors and from every public page. Leave pay, dates, deliverables, or the deadline blank and the portal shows &quot;To be confirmed&quot;.
      </p>
      <button type="submit" className={submitClass}>
        Save campaign
      </button>
    </form>
  );
}

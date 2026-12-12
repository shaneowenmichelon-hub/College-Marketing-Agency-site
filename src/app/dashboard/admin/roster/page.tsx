import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import { campusCounts, filterRoster } from "@/lib/ambassadors/doc";
import { readDoc } from "@/lib/ambassadors/persist";
import { campusCatalog } from "@/lib/ambassadors/campuses";
import { formatPhone } from "@/lib/ambassadors/phone";
import { AdminNav, Flash, fieldClass, queryValue } from "@/components/ambassadors/bits";

export default async function RosterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard/login?next=/dashboard/admin");
  const params = await searchParams;
  const doc = await readDoc();
  const counts = campusCounts(doc);
  const campus = queryValue(params.campus);
  const greek = queryValue(params.greek) || "any";
  const followers = queryValue(params.followers);
  const search = queryValue(params.q);
  const people = filterRoster(doc, {
    campus: campus || undefined,
    greek,
    minFollowers: followers ? Number(followers) : undefined,
    search,
  });
  const approvedTotal = doc.ambassadors.filter((ambassador) => ambassador.status === "approved").length;

  return (
    <div>
      <AdminNav current="/dashboard/admin/roster" />
      <Flash notice={queryValue(params.notice)} error={queryValue(params.error)} />
      <h1 className="font-display text-4xl font-bold">Roster by campus</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
        {approvedTotal} approved. UF is counted as Florida. A campus with zero approved ambassadors still appears so you can see the gap.
      </p>
      <div className="mt-4 overflow-x-auto rounded-[4px] border-2 border-ink bg-white">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Approved ambassadors and pipeline counts by campus</caption>
          <thead className="bg-[color:var(--surface-muted)]">
            <tr>
              <th scope="col" className="border-b-2 border-ink px-3 py-2 text-left font-bold">
                Campus
              </th>
              <th scope="col" className="border-b-2 border-ink px-3 py-2 text-right font-bold">
                Approved
              </th>
              <th scope="col" className="border-b-2 border-ink px-3 py-2 text-right font-bold">
                In pipeline
              </th>
            </tr>
          </thead>
          <tbody>
            {counts.map((row) => (
              <tr key={row.campusKey} className="odd:bg-white even:bg-[color:var(--surface-muted)]">
                <th scope="row" className="px-3 py-2 text-left font-medium">
                  <Link href={`/dashboard/admin/roster?campus=${row.campusKey}`} className="underline-offset-2 hover:underline">
                    {row.campusLabel}
                  </Link>
                </th>
                <td className="px-3 py-2 text-right font-bold">{row.approved}</td>
                <td className="px-3 py-2 text-right">{row.pipeline}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form method="get" action="/dashboard/admin/roster" className="mt-6 grid gap-3 rounded-[4px] border-2 border-ink bg-white p-4 sm:grid-cols-4">
        <label className="text-sm font-bold">
          Campus
          <select name="campus" defaultValue={campus} className={`${fieldClass} mt-1`}>
            <option value="">All</option>
            {campusCatalog().map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Greek
          <select name="greek" defaultValue={greek} className={`${fieldClass} mt-1`}>
            <option value="any">Any</option>
            <option value="greek">In Greek life</option>
            <option value="none">Not in Greek life</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          Followers
          <select name="followers" defaultValue={followers} className={`${fieldClass} mt-1`}>
            <option value="">Any size</option>
            <option value="1000">1,000+</option>
            <option value="5000">5,000+</option>
            <option value="10000">10,000+</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          Search
          <input name="q" defaultValue={search} placeholder="Name, handle, org" className={`${fieldClass} mt-1`} />
        </label>
        <button type="submit" className="min-h-12 rounded-[3px] border-2 border-ink bg-accent px-4 text-sm font-bold uppercase text-white sm:col-span-4">
          Filter
        </button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-[4px] border-2 border-ink bg-white">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <caption className="sr-only">Approved ambassadors</caption>
          <thead className="bg-[color:var(--surface-muted)]">
            <tr>
              {["Name", "Campus", "Greek", "Followers", "Phone", "Email"].map((heading) => (
                <th key={heading} scope="col" className="border-b-2 border-ink px-3 py-2 text-left font-bold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map((ambassador) => (
              <tr key={ambassador.id} className="odd:bg-white even:bg-[color:var(--surface-muted)]">
                <th scope="row" className="px-3 py-2 text-left font-medium">
                  {ambassador.fullName}
                </th>
                <td className="px-3 py-2">{ambassador.campusLabel}</td>
                <td className="px-3 py-2">{ambassador.greekOrg || "—"}</td>
                <td className="px-3 py-2">{Math.max(ambassador.igFollowers ?? 0, ambassador.ttFollowers ?? 0).toLocaleString()}</td>
                <td className="px-3 py-2">{formatPhone(ambassador.phone)}</td>
                <td className="px-3 py-2">{ambassador.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {people.length === 0 ? <p className="px-3 py-4 text-sm">No approved ambassadors match.</p> : null}
      </div>
    </div>
  );
}

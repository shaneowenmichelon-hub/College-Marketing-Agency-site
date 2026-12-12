import { redirect } from "next/navigation";
import { getSession } from "@/lib/ambassadors/auth";
import { importAmbassadorCsv } from "@/lib/ambassadors/actions";
import { AdminNav, Flash, fieldClass, queryValue, submitClass } from "@/components/ambassadors/bits";

export default async function ImportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard/login?next=/dashboard/admin");
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-2xl">
      <AdminNav current="/dashboard/admin/import" />
      <Flash notice={queryValue(params.notice)} error={queryValue(params.error)} />
      <h1 className="font-display text-4xl font-bold">Import ambassadors</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
        CSV of people who are already ambassadors. They land on the roster as approved, source import, with no questionnaire text.
        Required columns: full_name, email, phone, campus. Optional: grad_year, instagram, tiktok, ig_followers, tt_followers, greek_org, clubs.
      </p>
      <form action={importAmbassadorCsv} className="mt-5 space-y-4 rounded-[4px] border-2 border-ink bg-white p-4">
        <label className="block text-sm font-bold" htmlFor="file">
          CSV file
        </label>
        <input id="file" name="file" type="file" accept=".csv,text/csv" className="block w-full text-sm" />
        <label className="block text-sm font-bold" htmlFor="csv">
          Or paste CSV
        </label>
        <textarea id="csv" name="csv" rows={8} className={fieldClass} placeholder="full_name,email,phone,campus,grad_year" />
        <button type="submit" className={submitClass}>
          Add to roster
        </button>
      </form>
    </div>
  );
}

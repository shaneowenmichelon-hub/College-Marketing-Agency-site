import { pageMetadata } from "@/lib/seo";
import { submitQuestionnaire } from "@/lib/ambassadors/actions";
import { findByToken } from "@/lib/ambassadors/doc";
import { readDoc } from "@/lib/ambassadors/persist";
import { firstName } from "@/lib/ambassadors/student";
import { fieldClass, queryValue, submitClass } from "@/components/ambassadors/bits";

export const metadata = pageMetadata({
  title: "Ambassador questionnaire",
  description: "Finish your ambassador application.",
  path: "/dashboard/questionnaire",
  index: false,
  follow: false,
});

export default async function QuestionnairePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const doc = await readDoc();
  const ambassador = findByToken(doc, token);
  if (!ambassador) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-display text-4xl font-bold">Link not found</h1>
        <p className="mt-3 text-sm">This questionnaire link is not valid. Use the link from your text or email.</p>
      </div>
    );
  }
  if (queryValue(query.done) === "1" || ambassador.status === "approved") {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-display text-4xl font-bold">Got it, {firstName(ambassador.fullName)}</h1>
        <p className="mt-3 text-sm">
          An admin reviews every application. If you&apos;re approved, we&apos;ll text you a link to log in. If not, you&apos;ll get a note that you can reapply later.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <p className="mono-label text-[11px] text-[color:var(--muted-on-light)]">{ambassador.campusLabel}</p>
      <h1 className="mt-2 font-display text-4xl font-bold">A few short questions</h1>
      <p className="mt-3 text-sm text-[color:var(--muted-on-light)]">
        Hi {firstName(ambassador.fullName)}. This takes about five minutes. Write like you&apos;re texting a teammate — specific answers help.
      </p>
      {queryValue(query.error) ? (
        <p role="alert" className="mt-4 rounded-[3px] border-2 border-ink bg-red-50 px-4 py-3 text-sm text-red-700">
          {queryValue(query.error)}
        </p>
      ) : null}
      <form action={submitQuestionnaire.bind(null, token)} className="mt-5 space-y-5">
        {ambassador.questions.map((question, index) => (
          <div key={question.id}>
            <label className="block text-sm font-bold" htmlFor={question.id}>
              {index + 1}. {question.prompt}
            </label>
            <textarea id={question.id} name={`q_${question.id}`} required minLength={2} rows={3} className={`${fieldClass} mt-2`} />
          </div>
        ))}
        <button type="submit" className={submitClass}>
          Submit answers
        </button>
      </form>
    </div>
  );
}

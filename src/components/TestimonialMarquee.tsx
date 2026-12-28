import type { Testimonial } from "@/site.config";

/**
 * Client quotes, each rendered once. A testimonial with an empty quote is skipped.
 */
export function TestimonialMarquee({ testimonials }: { testimonials: Testimonial[] }) {
  const live = testimonials.filter((t) => t.quote.trim().length > 0);
  if (live.length === 0) return null;

  return (
    <div role="region" aria-label="Client testimonials">
      <ul className="grid gap-4 md:grid-cols-2">
        {live.map((t) => (
          <li key={t.name}>
            <figure className="flex h-full flex-col justify-between border border-[color:var(--border-on-light)] bg-white p-6">
              <blockquote className="text-base leading-relaxed text-ink">{t.quote}</blockquote>
              <figcaption className="mt-5 border-t border-[color:var(--border-on-light)] pt-4">
                <div className="font-display text-sm font-bold text-ink">{t.name}</div>
                <div className="mt-1 text-sm text-[color:var(--muted-on-light)]">{t.title}</div>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

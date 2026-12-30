import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { exploreServiceLink } from "@/lib/explore-service-link";

export function ServiceCard({
  icon: Icon,
  title,
  blurb,
  href,
  price,
}: {
  icon: LucideIcon;
  title: string;
  blurb: string;
  href: string;
  price?: string;
  index?: number;
}) {
  const link = exploreServiceLink(title);

  return (
    <Link
      href={href}
      className="group flex h-full flex-col border border-[color:var(--border-on-light)] bg-white p-6"
    >
      <span className="inline-flex h-11 w-11 items-center justify-center text-ink">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <h3 className="mt-4 font-display text-xl font-bold text-ink">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[color:var(--muted-on-light)]">{blurb}</p>
      {price ? <p className="mt-4 text-sm font-semibold text-ink">{price}</p> : null}
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
        {link.visible}
        {link.srOnly ? <span className="sr-only"> {link.srOnly}</span> : null}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

import type { ReactNode } from "react";
import { Section } from "./ui/Section";
import { Button } from "./ui/Button";

type CTAButton = { label: string; href: string; variant?: "primary" | "lime" | "ghost-dark" };

export function CTASection({
  eyebrow,
  title,
  intro,
  primary,
  secondary,
  note,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: string;
  primary: CTAButton;
  secondary?: CTAButton;
  note?: string;
}) {
  return (
    <Section tone="dark" containerClassName="text-center">
      <div className="mx-auto max-w-3xl">
        {eyebrow ? (
          <p className="mb-3 text-sm font-medium text-[color:var(--accent-2)]">{eyebrow}</p>
        ) : null}
        <h2 className="text-balance font-display text-3xl font-bold leading-[1.08] text-white sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        {intro ? (
          <p className="mx-auto mt-4 max-w-2xl text-base text-[color:var(--muted-on-dark)] sm:text-lg">
            {intro}
          </p>
        ) : null}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
          <Button
            href={primary.href}
            variant={primary.variant ?? "lime"}
            size="lg"
            className="!h-auto max-w-full whitespace-normal text-balance text-center leading-snug"
          >
            {primary.label}
          </Button>
          {secondary ? (
            <Button
              href={secondary.href}
              variant={secondary.variant ?? "ghost-dark"}
              size="lg"
              className="!h-auto max-w-full whitespace-normal text-balance text-center leading-snug"
            >
              {secondary.label}
            </Button>
          ) : null}
        </div>
        {note ? (
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[color:var(--muted-on-dark)]">
            {note}
          </p>
        ) : null}
      </div>
    </Section>
  );
}

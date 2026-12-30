import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  onDark = false,
  className,
  as: HeadingTag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  onDark?: boolean;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "mb-3 text-sm font-medium",
            onDark ? "text-[color:var(--accent-2)]" : "text-[color:var(--muted-on-light)]",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag
        className={cn(
          "text-balance font-display text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-[1.08]",
          onDark ? "text-white" : "text-ink",
        )}
      >
        {title}
      </HeadingTag>
      {intro ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            onDark
              ? "text-[color:var(--muted-on-dark)]"
              : "text-[color:var(--muted-on-light)]",
          )}
        >
          {intro}
        </p>
      ) : null}
    </div>
  );
}

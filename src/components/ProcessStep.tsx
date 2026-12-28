import { cn } from "@/lib/utils";

export function ProcessStep({
  title,
  body,
  onDark = false,
}: {
  step?: number;
  title: string;
  body: string;
  onDark?: boolean;
  index?: number;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col border-t pt-5",
        onDark ? "border-white/20" : "border-[color:var(--border-on-light)]",
      )}
    >
      <h3 className={cn("font-display text-lg font-bold", onDark ? "text-white" : "text-ink")}>
        {title}
      </h3>
      <p
        className={cn(
          "mt-2 text-sm leading-relaxed",
          onDark ? "text-[color:var(--muted-on-dark)]" : "text-[color:var(--muted-on-light)]",
        )}
      >
        {body}
      </p>
    </div>
  );
}

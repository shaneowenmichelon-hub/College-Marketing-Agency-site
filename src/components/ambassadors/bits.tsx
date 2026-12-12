import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { logout } from "@/lib/ambassadors/actions";
import type { Session } from "@/lib/ambassadors/types";

export { fieldClass, secondaryButtonClass, submitClass } from "@/components/ambassadors/styles";

export function Flash({ notice, error }: { notice?: string; error?: string }) {
  if (!notice && !error) return null;
  return (
    <p
      role="status"
      className={
        error
          ? "mb-4 rounded-[3px] border-2 border-ink bg-red-50 px-4 py-3 text-sm text-red-700"
          : "mb-4 rounded-[3px] border-2 border-ink bg-[color:var(--accent-2)] px-4 py-3 text-sm text-ink"
      }
    >
      {error || notice}
    </p>
  );
}

export function statusLabel(status: string): string {
  switch (status) {
    case "questionnaire_sent":
      return "Questionnaire sent";
    case "questionnaire_done":
      return "Scored";
    case "not_selected":
      return "Not selected";
    case "waitlisted":
      return "Waitlisted";
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
}

export function Pill({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "lime" | "blue" | "orange" }) {
  const tones = {
    ink: "bg-white text-ink",
    lime: "bg-[color:var(--accent-2)] text-ink",
    blue: "bg-accent text-white",
    orange: "bg-[color:var(--orange)] text-ink",
  };
  return (
    <span className={`mono-label inline-flex rounded-[3px] border-2 border-ink px-2 py-1 text-[10px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function toneFor(status: string): "ink" | "lime" | "blue" | "orange" {
  if (status === "approved" || status === "selected" || status === "live") return "lime";
  if (status === "waitlisted" || status === "not_selected" || status === "closed") return "orange";
  if (status === "questionnaire_done" || status === "applied") return "blue";
  return "ink";
}

const adminLinks = [
  { href: "/dashboard/admin", label: "Pipeline" },
  { href: "/dashboard/admin/roster", label: "Roster" },
  { href: "/dashboard/admin/campaigns", label: "Campaigns" },
  { href: "/dashboard/admin/import", label: "Import" },
];

export function AdminNav({ current }: { current: string }) {
  return (
    <nav aria-label="Admin" className="mb-5 flex gap-2 overflow-x-auto pb-1">
      {adminLinks.map((link) => {
        const active = current === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-[3px] border-2 border-ink px-3 py-2 text-xs font-bold uppercase tracking-wide ${
              active ? "bg-ink text-white" : "bg-white text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PortalHeader({ session }: { session: Session | null }) {
  return (
    <header className="sticky top-0 z-20 border-b-2 border-ink bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="mono-label hidden text-[10px] text-[color:var(--muted-on-light)] sm:inline">Portal</span>
        </div>
        <nav aria-label="Portal" className="flex items-center gap-2">
          {session?.role === "admin" ? (
            <Link href="/dashboard/admin" className="text-sm font-bold text-ink underline-offset-2 hover:underline">
              Admin
            </Link>
          ) : null}
          {session?.ambassadorId ? (
            <Link href="/dashboard/profile" className="text-sm font-bold text-ink underline-offset-2 hover:underline">
              Profile
            </Link>
          ) : null}
          {session ? (
            <form action={logout}>
              <button type="submit" className="text-sm font-bold text-ink underline-offset-2 hover:underline">
                Log out
              </button>
            </form>
          ) : (
            <Link href="/dashboard/login" className="text-sm font-bold text-ink underline-offset-2 hover:underline">
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function queryValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/ambassadors/auth";
import { PortalHeader } from "@/components/ambassadors/bits";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const metadata = pageMetadata({
  title: "Ambassador portal",
  description: "Private ambassador portal.",
  path: "/dashboard",
  index: false,
  follow: false,
});

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  let session = null;
  try {
    session = await getSession();
  } catch (error) {
    console.error("[ambassadors] session unavailable", error instanceof Error ? error.message : "unknown");
  }
  return (
    <div className="min-h-screen bg-[color:var(--surface-muted)] text-ink">
      <PortalHeader session={session} />
      <div className="mx-auto w-full max-w-5xl px-4 py-5">{children}</div>
    </div>
  );
}

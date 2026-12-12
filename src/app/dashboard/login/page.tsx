import { pageMetadata } from "@/lib/seo";
import { adminEmails, adminPhones } from "@/lib/ambassadors/auth";
import { devCodeVisible } from "@/lib/ambassadors/sms";
import { LoginForm } from "@/components/ambassadors/LoginForm";

export const metadata = pageMetadata({
  title: "Ambassador login",
  description: "Log in to the ambassador portal.",
  path: "/dashboard/login",
  index: false,
  follow: false,
});

export default function LoginPage() {
  const allowlistEmpty = adminPhones().size + adminEmails().size === 0;
  return (
    <div className="mx-auto max-w-lg">
      <p className="mono-label text-[11px] text-[color:var(--muted-on-light)]">Ambassador portal</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Log in with your phone</h1>
      <p className="mt-3 text-sm text-[color:var(--muted-on-light)]">
        Use the mobile number on your application. We&apos;ll text you a one-time code. Approved ambassadors and the admin team use the same login.
      </p>
      <div className="mt-6 rounded-[4px] border-2 border-ink bg-white p-5 shadow-[6px_6px_0_var(--ink)]">
        <LoginForm stub={devCodeVisible()} allowlistEmpty={allowlistEmpty} />
      </div>
    </div>
  );
}

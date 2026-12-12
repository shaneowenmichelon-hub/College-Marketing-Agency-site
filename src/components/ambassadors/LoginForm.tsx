"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestLoginCode, verifyLoginCode } from "@/lib/ambassadors/actions";
import { fieldClass, submitClass } from "@/components/ambassadors/styles";

export function LoginForm({ stub, allowlistEmpty }: { stub: boolean; allowlistEmpty: boolean }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  function sendCode() {
    setError("");
    start(async () => {
      const result = await requestLoginCode(phone);
      if (!result.ok) {
        setError(result.error || "Could not send a code.");
        return;
      }
      setSent(true);
      setDevCode(result.devCode || "");
    });
  }

  function verify() {
    setError("");
    start(async () => {
      const result = await verifyLoginCode(phone, code);
      if (!result.ok) setError(result.error);
      else router.push(result.href);
    });
  }

  return (
    <div className="space-y-4">
      {stub && allowlistEmpty ? (
        <p className="rounded-[3px] border-2 border-ink bg-amber-50 px-4 py-3 text-sm text-ink">
          No admin allowlist is set. Add <span className="font-bold">AMBASSADOR_ADMIN_PHONES</span> before anyone can open the admin.
        </p>
      ) : null}
      <label className="block text-sm font-bold" htmlFor="phone">
        Mobile number
      </label>
      <input
        id="phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        className={fieldClass}
        placeholder="(504) 555-0100"
      />
      <button type="button" className={submitClass} disabled={pending || phone.trim().length < 7} onClick={sendCode}>
        {pending && !sent ? "Sending…" : "Text me a code"}
      </button>
      {sent ? (
        <div className="space-y-3">
          {devCode ? (
            <p className="rounded-[3px] border-2 border-ink bg-[color:var(--accent-2)] px-4 py-3 text-sm text-ink" role="status">
              Preview mode: your code is <span className="font-bold tracking-widest">{devCode}</span>. Texts are logged, not sent.
            </p>
          ) : (
            <p className="text-sm text-[color:var(--muted-on-light)]" role="status">
              Check your texts for a 6-digit code.
            </p>
          )}
          <label className="block text-sm font-bold" htmlFor="code">
            Code
          </label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className={fieldClass}
            placeholder="123456"
          />
          <button type="button" className={submitClass} disabled={pending || code.trim().length < 4} onClick={verify}>
            {pending ? "Checking…" : "Log in"}
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-[3px] border-2 border-ink bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

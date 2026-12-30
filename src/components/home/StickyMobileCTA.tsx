"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { CONSENT_EVENT, getConsent } from "@/lib/analytics";

const KEY = "ch_sticky_cta_dismissed";

export function StickyMobileCTA() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [consentSettled, setConsentSettled] = useState(false);

  useEffect(() => {
    if (getConsent() !== null) {
      setConsentSettled(true);
      return;
    }
    const onDecision = () => setConsentSettled(true);
    window.addEventListener(CONSENT_EVENT, onDecision);
    return () => window.removeEventListener(CONSENT_EVENT, onDecision);
  }, []);

  useEffect(() => {
    let already = false;
    try {
      already = sessionStorage.getItem(KEY) === "1";
    } catch {
      /* ignore */
    }
    if (already) {
      setDismissed(true);
      return;
    }
    setDismissed(false);
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (dismissed || !consentSettled) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 lg:hidden ${
        show ? "translate-y-0" : "pointer-events-none translate-y-[130%]"
      }`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="mx-3 flex items-center gap-3 border border-[color:var(--border-on-light)] bg-white p-3">
        <p className="min-w-0 flex-1 text-sm font-semibold leading-tight text-ink">Planning a campus launch?</p>
        <Link
          href="/contact"
          className="inline-flex min-h-11 max-w-[11.5rem] shrink-0 items-center justify-center gap-1.5 rounded-[4px] bg-accent px-3 text-center text-sm font-semibold leading-tight text-white"
        >
          Tell us what you&apos;re launching <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

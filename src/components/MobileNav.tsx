"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { X } from "lucide-react";
import { siteConfig } from "@/site.config";
import { Button } from "./ui/Button";

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }, 40);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div
        ref={panelRef}
        className="flex h-[100svh] flex-col bg-white text-ink"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[color:var(--border-on-light)] px-5">
          <span className="text-sm font-medium text-[color:var(--muted-on-light)]">Menu</span>
          <button
            data-autofocus
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-sm font-medium text-[color:var(--muted-on-light)]">For brands</p>
          <ul className="mt-2">
            {siteConfig.nav.map((item) => (
              <li key={item.href} className="border-b border-[color:var(--border-on-light)]">
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex min-h-12 items-center font-display text-2xl font-bold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="border-b border-[color:var(--border-on-light)]">
              <Link
                href="/build-a-campaign"
                onClick={onClose}
                className="flex min-h-12 items-center font-display text-2xl font-bold"
              >
                Build a Campaign
              </Link>
            </li>
          </ul>

          <p className="mt-8 text-sm font-medium text-[color:var(--muted-on-light)]">For students</p>
          <Link
            href="/become-an-ambassador"
            onClick={onClose}
            className="mt-2 flex min-h-12 items-center font-display text-2xl font-bold"
          >
            Become an Ambassador
          </Link>
        </nav>

        <div className="shrink-0 border-t border-[color:var(--border-on-light)] px-5 pt-4 [padding-bottom:calc(1rem+env(safe-area-inset-bottom))]">
          <div className="flex flex-col gap-3">
            <Button href="/contact" variant="primary" size="lg">
              Book a Call
            </Button>
            <Button href="/build-a-campaign" variant="secondary" size="lg">
              Build a Campaign
            </Button>
          </div>
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="mt-4 block min-h-11 text-center text-sm text-[color:var(--muted-on-light)]"
          >
            {siteConfig.contact.email}
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/site.config";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Button } from "./ui/Button";
import { MobileNav } from "./MobileNav";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className="sticky top-0 z-50 border-b border-[color:var(--border-on-light)] bg-white"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-container items-center justify-between px-5 sm:px-6 lg:px-8"
      >
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {siteConfig.nav
            .filter((item) => item.href !== "/")
            .map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-[4px] px-3 text-sm font-medium transition-colors",
                    isActive(item.href) ? "text-accent" : "text-ink/80 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <Button href="/become-an-ambassador" variant="secondary" size="sm">
            Become an Ambassador
          </Button>
          <Button href="/contact" variant="primary" size="sm">
            Book a Call
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-[4px] bg-accent px-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Book a Call
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] text-ink"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}

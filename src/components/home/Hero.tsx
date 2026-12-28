import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/site.config";
import { INQUIRY_BRIEF_LINE } from "@/lib/inquiry-handoff";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const HERO_STAT_KEYS = ["ambassadors", "campuses", "socialReach", "speedToActivation"] as const;

export function Hero({ heroPhotos }: { heroPhotos?: { src: string; alt: string }[] }) {
  const photo = heroPhotos?.[0];

  return (
    <section className="border-b border-[color:var(--border-on-light)] bg-surface">
      <Container>
        <div className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div className="flex flex-col items-start">
            {siteConfig.showCredibility ? (
              <p className="text-sm font-medium text-[color:var(--muted-on-light)]">
                {siteConfig.credibilityLine}
              </p>
            ) : null}

            <h1 className="mt-4 max-w-3xl text-balance font-display text-[clamp(2.25rem,6vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.035em] text-ink">
              Where brands meet campus culture.
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[color:var(--muted-on-light)]">
              We put your brand in front of college students through events, brand
              ambassadors, and product placement. We reach them on the campuses where
              they live, study, and go out.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:max-w-lg sm:flex-row">
              <Button href="/contact" variant="primary" size="lg">
                Book a Call
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="/build-a-campaign" variant="secondary" size="lg">
                Build a Campaign
              </Button>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[color:var(--muted-on-light)]">
              {INQUIRY_BRIEF_LINE}
            </p>

            <ul className="mt-8 grid w-full grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {HERO_STAT_KEYS.map((key) => {
                const stat = siteConfig.stats.find((s) => s.key === key);
                if (!stat) return null;
                return (
                  <li key={key}>
                    <p className="font-display text-2xl font-bold text-ink">{stat.value}</p>
                    <p className="mt-1 text-sm text-[color:var(--muted-on-light)]">
                      {stat.shortLabel ?? stat.label}
                    </p>
                  </li>
                );
              })}
            </ul>

            <Link
              href="/become-an-ambassador"
              className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-2 underline-offset-4"
            >
              Student? Become an ambassador
            </Link>
          </div>

          {photo ? (
            <figure className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-surface-muted sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                priority
                sizes="(min-width: 1024px) 36vw, 100vw"
                className="object-cover"
              />
            </figure>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

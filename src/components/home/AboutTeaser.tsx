import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StepTimeline } from "@/components/ui/StepTimeline";

/** "Sobre nosotros" preview on the home, linking to the full /nosotros page. */
export function AboutTeaser() {
  const { promise, about } = siteConfig;

  return (
    <section aria-labelledby="nosotros-title" className="grid items-start gap-8 md:gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-5 md:space-y-6">
        <h2 id="nosotros-title" className="text-[1.75rem] font-extrabold leading-[1.1] md:text-[2.6rem]">
          Reacondicionadas profesionalmente, <span className="text-primary">con todo funcional</span>
        </h2>
        <p className="leading-relaxed text-on-surface-variant md:text-lg">{about.intro}</p>
        <blockquote className="border-l-2 border-primary pl-5 font-medium md:text-lg leading-relaxed text-on-surface">
          {promise.body}
        </blockquote>
        <Link href="/nosotros" className={buttonClasses({ variant: "outline", size: "md", className: "min-h-12" })}>
          Conoce más sobre nosotros <Icon name="arrow" />
        </Link>
      </div>

      {/* Same step pattern as "Cómo comprar". A real photo per step can be set
          in siteConfig.about.process[].photo. */}
      <StepTimeline
        steps={about.process}
        className="lg:pt-2"
        renderPhoto={(step) => (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10">
            <Image src={step.photo!} alt={step.title} fill sizes="64px" className="object-cover" />
          </span>
        )}
      />
    </section>
  );
}

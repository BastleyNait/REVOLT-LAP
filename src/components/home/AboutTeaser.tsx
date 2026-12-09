import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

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

      {/* The process as four tiles: a real photo when one is set in siteConfig
          (about.process[].photo), otherwise a big icon. */}
      <ol className="grid grid-cols-2 gap-3 md:gap-4">
        {about.process.map((step, index) => (
          <li key={step.title} className="glass relative flex flex-col overflow-hidden rounded-[1.5rem]">
            <div className="relative aspect-[2/1] bg-[radial-gradient(ellipse_at_30%_20%,rgb(18_180_128/0.22),transparent_70%)]">
              {step.photo ? (
                <Image src={step.photo} alt={step.title} fill sizes="(min-width: 1024px) 18rem, 45vw" className="object-cover" />
              ) : (
                <Icon name={step.icon} className="absolute left-4 top-4 text-[2.25rem] text-primary md:text-[2.75rem]" />
              )}
              <span className="absolute bottom-2 right-3 font-display text-3xl font-extrabold tabular-nums text-white/10 md:text-5xl">0{index + 1}</span>
            </div>
            <div className="p-3.5 md:p-5">
              <h3 className="font-bold leading-snug md:text-lg">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-on-surface-variant md:text-[0.9375rem]">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

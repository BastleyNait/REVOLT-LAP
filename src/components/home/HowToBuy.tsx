import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { StepTimeline } from "@/components/ui/StepTimeline";
import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { buttonClasses } from "@/components/ui/Button";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";

/**
 * "Cómo comprar sin riesgo": the real payment flow (small deposit → packing
 * video + shipping guide → balance → pickup key), the guarantees and, when
 * there are photos in the config, real deliveries. It answers on the page the
 * questions buyers kept asking on WhatsApp ("¿es confiable?", "¿tienen RUC?").
 */
export function HowToBuy() {
  const { howToBuy, deliveries } = siteConfig.home;
  const { googleBusinessUrl } = siteConfig.business;

  return (
    <section id="como-comprar" aria-labelledby="como-comprar-title" className="glass scroll-mt-28 rounded-[2rem] p-6 md:p-10">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h2 id="como-comprar-title" className="text-[1.75rem] font-extrabold leading-[1.1] md:text-[2.6rem]">
            {howToBuy.title}
          </h2>
          <p className="leading-relaxed text-on-surface-variant md:text-lg">{howToBuy.subtitle}</p>
        </div>
        <WhatsappLink
          href={generalWhatsappUrl()}
          source="como_comprar"
          className={buttonClasses({ variant: "primary", size: "md", className: "min-h-12 self-start md:self-auto" })}
        >
          <WhatsappIcon className="text-lg" /> Escríbenos
        </WhatsappLink>
      </div>

      <StepTimeline steps={siteConfig.home.steps} horizontal className="mt-8 md:mt-10" />
      <PurchaseGuarantees className="mt-8 border-t border-white/10 pt-6 md:mt-10 md:pt-8" plain />

      <Link
        href={siteConfig.home.purchasePage.path}
        className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:decoration-primary"
      >
        Ver el procedimiento completo de envío <Icon name="arrow" />
      </Link>

      {googleBusinessUrl ? (
        <a
          href={googleBusinessUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ variant: "outline", size: "md", className: "mt-6 min-h-12" })}
        >
          <Icon name="verified" className="text-lg text-primary" /> Ver reseñas en Google
        </a>
      ) : null}

      {deliveries.length ? (
        <div className="mt-10 border-t border-white/10 pt-8">
          <h3 className="text-xl font-bold">Entregas reales</h3>
          <p className="mt-1 text-on-surface-variant">Algunas de las laptops que ya entregamos.</p>
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {deliveries.map((photo) => (
              <li key={photo.src} className="relative aspect-square overflow-hidden rounded-2xl bg-black/40">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 16rem, 45vw" className="object-cover" />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

/** The four purchase steps (no amounts: those live on /como-comprar and in the FAQ). */
export function PurchaseSteps({ className }: { className?: string }) {
  const { steps } = siteConfig.home;
  return (
      <ol className={cn("grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/10", className)}>
        {steps.map((step, index) => (
          <li key={step.title} className="lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <span className="flex items-center gap-2.5">
              <span className="font-display text-sm font-bold tabular-nums text-primary">0{index + 1}</span>
              <Icon name={step.icon} className="text-xl text-primary" />
            </span>
            <h3 className="mt-2 text-lg font-bold md:text-xl">{step.title}</h3>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-on-surface-variant md:mt-2 md:text-base">{step.body}</p>
          </li>
        ))}
      </ol>
  );
}

/** Warranty, receipt, original parts, shipping — plus RUC and account holder. */
export function PurchaseGuarantees({ className, plain = false }: { className?: string; plain?: boolean }) {
  const { guarantees } = siteConfig.home;
  const { ruc, accountHolder } = siteConfig.business;
  return (
    <div className={className}>
      {plain ? (
        // Inside the "Cómo comprar" panel: a plain icon list, not cards inside a card.
        <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((item) => (
            <li key={item.title} className="flex gap-3">
              <Icon name={item.icon} className="mt-0.5 shrink-0 text-xl text-primary" />
              <div>
                <p className="font-bold leading-snug">{item.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-on-surface-variant">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {guarantees.map((item) => (
            <li key={item.title} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 sm:flex-row sm:gap-3 sm:p-4">
              <Icon name={item.icon} className="mt-0.5 shrink-0 text-xl text-primary" />
              <div>
                <p className="font-bold">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-on-surface-variant sm:text-[0.9375rem]">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {ruc || accountHolder ? (
        <p className="mt-6 flex gap-2.5 text-[0.9375rem] leading-relaxed text-on-surface-variant">
          <Icon name="verified" className="mt-0.5 shrink-0 text-lg text-primary" />
          <span>
            {ruc ? (
              <>
                RUC <strong className="font-semibold text-on-surface">{ruc}</strong>.{" "}
              </>
            ) : null}
            {accountHolder ? (
              <>
                Solo pagas a cuentas a nombre de <strong className="font-semibold text-on-surface">{accountHolder}</strong>, y los números
                te los pasamos únicamente por nuestro WhatsApp oficial{" "}
                <strong className="font-semibold text-on-surface">{siteConfig.whatsapp.display}</strong>. Nunca te pediremos depositar a
                otra persona.
              </>
            ) : null}
          </span>
        </p>
      ) : null}
    </div>
  );
}

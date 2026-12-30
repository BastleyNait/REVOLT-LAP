import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { buttonClasses } from "@/components/ui/Button";
import { GradTitle } from "@/components/ui/GradTitle";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { Timeline } from "@/components/fx/Timeline";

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
    <section id="como-comprar" aria-labelledby="como-comprar-title" className="scroll-mt-28">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h2 id="como-comprar-title" className="text-[2rem] font-black leading-[1.03] tracking-tight md:text-[3.2rem]">
            <GradTitle text={howToBuy.title} words={2} />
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

      <Timeline items={siteConfig.home.steps} className="mt-9 md:mt-12" />
      <PurchaseGuarantees className="mt-12 md:mt-16" />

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
        <div className="mt-14">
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

/** Warranty, receipt, original parts, shipping — plus RUC and account holder. */
export function PurchaseGuarantees({ className }: { className?: string }) {
  const { guarantees } = siteConfig.home;
  const { ruc, accountHolder } = siteConfig.business;
  return (
    <div className={className}>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-7 lg:grid-cols-4 lg:gap-x-8">
        {guarantees.map((item) => (
          <li key={item.title} className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/[0.14] text-xl text-[#5ff2b8]">
              <Icon name={item.icon} />
            </span>
            <div>
              <p className="font-bold">{item.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-on-surface-variant sm:text-[0.9375rem]">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
      {ruc || accountHolder ? (
        <p className="mt-9 flex max-w-4xl gap-2.5 text-[0.9375rem] leading-relaxed text-on-surface-variant">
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

import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { buttonClasses } from "@/components/ui/Button";
import { WhatsappIcon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { GradTitle } from "@/components/ui/GradTitle";
import ClickSpark from "@/components/ClickSpark";

/** Closing call to action: a personal recommendation over WhatsApp. */
export function FinalCta() {
  const { finalCta } = siteConfig.home;

  return (
    <section aria-labelledby="cta-title" className="hm-cta">
      <h2 id="cta-title">
        <GradTitle text={finalCta.title} words={2} />
      </h2>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-on-surface-variant md:text-xl">{finalCta.body}</p>
      <div className="mt-8">
        <ClickSpark sparkColor="#12B480" sparkSize={12} sparkRadius={26} sparkCount={10} duration={450}>
          <WhatsappLink
            href={generalWhatsappUrl("Hola REVOLT, ¿me ayudan a elegir una laptop? La necesito para: ")}
            source="cta_final"
            className={buttonClasses({ variant: "primary", size: "lg", className: "min-h-14" })}
          >
            <WhatsappIcon className="text-xl" /> {finalCta.label}
          </WhatsappLink>
        </ClickSpark>
      </div>
      <p className="mt-3 text-sm text-on-surface-variant">WhatsApp {siteConfig.whatsapp.display}</p>
    </section>
  );
}

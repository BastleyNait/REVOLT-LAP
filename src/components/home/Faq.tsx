import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { Icon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";

/**
 * Native <details> accordion: accessible, crawlable and zero JavaScript.
 * Defaults to the home FAQ; landings pass their own questions.
 */
export function Faq({
  items = siteConfig.home.faq,
  title = "Preguntas frecuentes",
  id = "preguntas",
}: {
  items?: ReadonlyArray<{ question: string; answer: string }>;
  title?: string;
  id?: string;
} = {}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid items-start gap-6 md:gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div className="space-y-4 lg:sticky lg:top-32">
        <h2 id={`${id}-title`} className="text-[2rem] font-black leading-[1.03] tracking-tight md:text-[3.2rem]">
          {title}
        </h2>
        <p className="leading-relaxed text-on-surface-variant md:text-lg">
          ¿Otra duda?{" "}
          <WhatsappLink
            href={generalWhatsappUrl()}
            source="faq"
            className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:decoration-primary"
          >
            Escríbenos por WhatsApp
          </WhatsappLink>{" "}
          y te respondemos.
        </p>
      </div>

      <div className="-mx-4 md:mx-0">
        {items.map((item) => (
          <details key={item.question} className="group rounded-3xl transition-colors duration-200 open:bg-white/[0.045] hover:bg-white/[0.045]">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-left text-base md:min-h-14 md:px-5 md:py-4 md:text-[1.05rem] font-semibold [&::-webkit-details-marker]:hidden">
              {item.question}
              <Icon
                name="chevron-down"
                className="text-xl text-primary transition-transform duration-200 ease-out-strong group-open:rotate-180"
              />
            </summary>
            <p className="px-4 pb-4 leading-relaxed md:px-5 md:pb-5 text-on-surface-variant">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

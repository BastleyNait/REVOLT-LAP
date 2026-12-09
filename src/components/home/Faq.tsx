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
  visible = 5,
}: {
  items?: ReadonlyArray<{ question: string; answer: string }>;
  title?: string;
  id?: string;
  /** Questions shown up front; the rest open with "Ver todas" (still in the HTML for Google). */
  visible?: number;
} = {}) {
  const first = items.slice(0, visible);
  const rest = items.slice(visible);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid items-start gap-6 md:gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div className="space-y-4 lg:sticky lg:top-32">
        <h2 id={`${id}-title`} className="text-[1.75rem] font-extrabold leading-[1.1] md:text-[2.6rem]">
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

      <div className="space-y-2.5 md:space-y-3">
        {first.map((item) => (
          <FaqItem key={item.question} item={item} />
        ))}
        {rest.length ? (
          <details className="group/more">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-6 font-bold text-primary transition-colors hover:bg-primary/15 group-open/more:hidden [&::-webkit-details-marker]:hidden">
              Ver todas las preguntas
              <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs tabular-nums">+{rest.length}</span>
            </summary>
            <div className="space-y-2.5 md:space-y-3">
              {rest.map((item) => (
                <FaqItem key={item.question} item={item} />
              ))}
            </div>
          </details>
        ) : null}
      </div>
    </section>
  );
}

function FaqItem({ item }: { item: { question: string; answer: string } }) {
  return (
    <details className="glass group rounded-2xl transition-[border-color] duration-200 open:border-primary/40">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-left text-base md:min-h-14 md:px-5 md:py-4 md:text-[1.05rem] font-semibold [&::-webkit-details-marker]:hidden">
        {item.question}
        <Icon
          name="chevron-down"
          className="text-xl text-primary transition-transform duration-200 ease-out-strong group-open:rotate-180"
        />
      </summary>
      <p className="px-4 pb-4 leading-relaxed md:px-5 md:pb-5 text-on-surface-variant">{item.answer}</p>
    </details>
  );
}

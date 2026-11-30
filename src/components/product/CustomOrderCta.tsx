import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils/cn";

const MESSAGE =
  "Hola REVOLT, no encontré la laptop que busco en la web. Quisiera pedirla a pedido.\nModelo o características: \nPresupuesto: \nLa usaré para: ";

/**
 * "¿No encuentras la que buscas?": under the catalogue grid (home, landings
 * and /laptops). Opens WhatsApp with a short template to fill in.
 */
export function CustomOrderCta({ source, className }: { source: string; className?: string }) {
  return (
    <aside
      aria-labelledby={`${source}-a-pedido`}
      className={cn(
        "relative isolate flex flex-col gap-5 overflow-hidden rounded-[1.75rem] border border-primary/25 p-6 sm:flex-row sm:items-center sm:justify-between md:p-8",
        "[background:linear-gradient(120deg,rgb(18_180_128/0.16),rgb(18_180_128/0.03)_55%,transparent),rgb(255_255_255/0.03)]",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/15 text-2xl text-primary">
          <Icon name="package" />
        </span>
        <div className="min-w-0">
          <h3 id={`${source}-a-pedido`} className="text-xl font-extrabold leading-tight md:text-2xl">
            ¿No encuentras la que buscas?
          </h3>
          <p className="mt-1.5 max-w-2xl text-[0.9375rem] leading-relaxed text-on-surface-variant md:text-base">
            También traemos laptops <strong className="font-semibold text-on-background">a pedido</strong>. Cuéntanos el modelo o lo que
            necesitas y tu presupuesto, y te la conseguimos.
          </p>
        </div>
      </div>
      <WhatsappLink
        href={generalWhatsappUrl(MESSAGE)}
        source={source}
        className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-6 text-sm font-bold text-on-primary transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97] sm:self-center"
      >
        <WhatsappIcon className="text-lg" /> Pedir mi laptop
      </WhatsappLink>
    </aside>
  );
}

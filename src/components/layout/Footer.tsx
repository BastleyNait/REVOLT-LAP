import Image from "next/image";
import Link from "next/link";
import { DEVELOPER, siteConfig } from "@/lib/config/site";
import { BookIcon } from "@/components/complaints/BookIcon";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { TiktokIcon, WhatsappIcon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { landingPath, landings } from "@/lib/seo/landings";

export function Footer() {
  const year = new Date().getFullYear();
  const { business, whatsapp } = siteConfig;
  const socials = siteConfig.socials.filter((social) => social.href);

  return (
    <footer className="mt-auto w-full bg-[linear-gradient(180deg,transparent,rgb(0_0_0/0.55)_45%)] px-4 pb-6 pt-10 md:px-8">
      <div className="mx-auto max-w-[75rem] py-8 wide:max-w-[min(92vw,120rem)]">
        <div className="grid gap-8 md:gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Link href="/" aria-label={`${siteConfig.name}, ir al inicio`} className="inline-block">
              <Image src="/logo-revolt.svg" unoptimized alt={siteConfig.name} width={960} height={244} className="h-8 w-auto" />
            </Link>
            <p className="max-w-xs leading-relaxed text-on-surface-variant">
              Tienda online de laptops reacondicionadas en {business.city}. Envíos a todo el {business.countryName}.
            </p>
            {socials.length ? (
              <ul aria-label="Redes sociales" className="flex flex-wrap gap-2">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${siteConfig.name} en ${social.label}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/[0.07] px-5 font-semibold text-on-surface transition-colors duration-150 hover:bg-white/[0.13]"
                    >
                      {social.label === "TikTok" ? <TiktokIcon className="text-lg" /> : null}
                      {/* The @handle when the link has one: people recognise it and can search it. */}
                      {social.href.match(/@[\w.]+/)?.[0] ?? social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Pie de página" className="space-y-3">
            <h2 className="text-sm font-semibold text-on-surface">Navegación</h2>
            <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
              {[{ label: "Inicio", href: "/" }, ...siteConfig.nav, { label: "Opiniones", href: "/opiniones" }].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
                  >
                    {item.label === "Preguntas" ? "Preguntas frecuentes" : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Categorías" className="space-y-3">
            <h2 className="text-sm font-semibold text-on-surface">Categorías</h2>
            <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
              <li>
                <Link href="/laptops" className="inline-flex min-h-10 items-center text-on-surface-variant transition-colors duration-150 hover:text-on-surface">
                  Todas las laptops
                </Link>
              </li>
              {landings.map((landing) => (
                <li key={landing.slug}>
                  <Link
                    href={landingPath(landing.slug)}
                    className="inline-flex min-h-10 items-center text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
                  >
                    {landing.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-on-surface">Atención por WhatsApp</h2>
            <WhatsappLink
              href={generalWhatsappUrl()}
              source="footer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary transition-[filter,transform] duration-150 ease-out-strong hover:brightness-110 active:scale-[0.97]"
            >
              <WhatsappIcon className="text-lg" /> {whatsapp.display}
            </WhatsappLink>
            {business.googleBusinessUrl ? (
              <a
                href={business.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-10 items-center text-on-surface-variant underline decoration-white/20 underline-offset-4 transition-colors duration-150 hover:text-on-surface"
              >
                Ver reseñas en Google
              </a>
            ) : null}
            <Link
              href="/libro-de-reclamaciones"
              className="mt-2 flex w-fit items-center gap-3 rounded-2xl bg-white/[0.04] py-2.5 pl-3 pr-4 transition-colors duration-150 hover:bg-white/[0.08]"
            >
              <BookIcon className="h-8 w-8 shrink-0 text-primary" />
              <span className="leading-tight">
                <span className="block text-sm font-bold text-on-surface">Libro de Reclamaciones</span>
                <span className="block text-xs text-on-surface-variant">Registra tu reclamo o queja</span>
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 text-sm text-on-surface-variant md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {siteConfig.legalName} · Tienda 100 % online · {business.city}, {business.countryName}
            {business.ruc ? ` · RUC ${business.ruc}` : ""} · Garantía de {siteConfig.warranty.months} meses · Boleta electrónica
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={DEVELOPER.url}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-10 items-center gap-1.5 transition-colors duration-150 hover:text-on-surface"
            >
              Desarrollado por <span className="font-semibold text-primary">{DEVELOPER.name}</span>
            </a>
            <Link href="/admin" rel="nofollow" className="inline-flex min-h-10 items-center transition-colors duration-150 hover:text-on-surface">
              Administración
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

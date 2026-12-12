"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { discountPercent, formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { siteConfig } from "@/lib/config/site";
import { Icon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { cn } from "@/lib/utils/cn";
import { SideTab } from "@/components/promo/SideTab";

/**
 * Cupón de reserva para laptops "en camino". Es opt-in, como el de Mercado
 * Libre: no se aplica hasta que se marca el check (o el toast lo activa), y el
 * botón de WhatsApp —el de la tarjeta y el de la barra móvil— cambia con él.
 */
const ReservationContext = createContext<{
  reserved: boolean;
  setReserved: (value: boolean) => void;
  /** Coupon amount in soles (set in /admin/configuracion). */
  couponPen: number;
  coupon: string;
} | null>(null);

export function ReservationProvider({ couponPen, children }: { couponPen: number; children: ReactNode }) {
  const [reserved, setReserved] = useState(false);
  const value = useMemo(() => ({ reserved, setReserved, couponPen, coupon: formatPrice(couponPen, "PEN") }), [reserved, couponPen]);
  return <ReservationContext.Provider value={value}>{children}</ReservationContext.Provider>;
}

function useReservation() {
  const context = useContext(ReservationContext);
  if (!context) throw new Error("ReservationOffer fuera de ReservationProvider");
  return context;
}


/**
 * Lo que se ve según el cupón: con él activo el precio grande baja y el precio
 * anterior pasa a ser el de lista (o el de hoy si no tenía uno). Es solo
 * presentación: el precio real del producto no cambia.
 */
function pricing(price: number, originalPrice: number | null, currency: string, reserved: boolean, couponPen: number) {
  const applies = reserved && currency === "PEN";
  const shown = applies ? Math.max(price - couponPen, 0) : price;
  const listed = originalPrice && originalPrice > price ? originalPrice : null;
  const was = applies ? (listed ?? price) : listed;
  const saved = was ? was - shown : null;
  return { applies, shown, was, saved, percent: was ? discountPercent(shown, was) : null, listed };
}

/** El check de la ficha: "Reserva y llévate S/ X de cupón", con el precio final al marcarlo. */
export function ReservationCheck({
  price,
  originalPrice,
  currency,
}: {
  price: number;
  originalPrice: number | null;
  currency: string;
}) {
  const { reserved, setReserved, couponPen, coupon } = useReservation();
  const final = currency === "PEN" ? formatPrice(Math.max(price - couponPen, 0), "PEN") : null;
  // Ahorro total con el cupón: el descuento que ya tenía la laptop + el cupón.
  const listed = originalPrice && originalPrice > price ? originalPrice : null;
  const totalSaved = currency === "PEN" ? (listed ? listed - price : 0) + couponPen : null;

  return (
    <label
      className={cn(
        "coupon-shine relative flex cursor-pointer items-start gap-3.5 overflow-hidden rounded-2xl border p-4 transition-colors duration-200",
        reserved ? "border-deal bg-deal/15" : "border-deal/50 bg-deal/[0.07] hover:border-deal",
      )}
    >
      <input
        type="checkbox"
        checked={reserved}
        onChange={(event) => setReserved(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors duration-150",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-deal peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-transparent",
          reserved ? "border-deal bg-deal text-on-deal" : "border-deal/70 bg-transparent text-transparent",
        )}
      >
        <Icon name="check-plain" className="text-base" />
      </span>
      <span className="min-w-0 text-[0.9375rem] leading-snug">
        <span className="block text-base font-bold text-on-background">Reserva ahora y llévate {coupon} de cupón</span>
        {totalSaved ? (
          <span className="mt-1 block font-bold text-deal">
            Ahorras {formatPrice(totalSaved, "PEN")} en total
            {listed ? ` (${formatPrice(listed - price, "PEN")} de descuento + ${coupon} de cupón)` : " con tu cupón"}
          </span>
        ) : null}
        <span className="mt-1 block text-on-surface-variant">
          {reserved && final ? (
            <>
              Tu precio con cupón: <strong className="font-bold text-deal">{final}</strong>. Lo confirmamos por WhatsApp.
            </>
          ) : (
            "Solo para laptops en preventa: resérvala antes de que llegue y el cupón se descuenta de tu compra."
          )}
        </span>
      </span>
    </label>
  );
}

/** Bloque de precio de la ficha: baja al activar el cupón y el chip naranja suma el ahorro total. */
export function ReservationPrice({
  price,
  originalPrice,
  currency,
  usdRate,
}: {
  price: number;
  originalPrice: number | null;
  currency: string;
  usdRate: number;
}) {
  const { reserved, couponPen, coupon } = useReservation();
  const view = pricing(price, originalPrice, currency, reserved, couponPen);
  const usd = formatUsdEquivalent(view.shown, currency, usdRate);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="font-display text-5xl font-extrabold leading-none tracking-tight text-white">
          {formatPrice(view.shown, currency)}
        </p>
        {view.was ? (
          <p className="pb-1 text-lg text-on-surface-variant">
            <span className="sr-only">Precio anterior: </span>
            <s>{formatPrice(view.was, currency)}</s>
          </p>
        ) : null}
      </div>
      {usd ? (
        <p className="mt-2 text-on-surface-variant">
          o paga en dólares: <span className="font-bold text-on-background">{usd}</span>{" "}
          <span className="text-sm">(ahorras hasta {formatPrice(siteConfig.usdPayment.discountPen, "PEN")})</span>
        </p>
      ) : null}
      {view.saved ? (
        <p className="mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-deal-strong px-3 py-1 text-sm font-bold text-on-deal">
          <Icon name="deal" /> Ahorras {formatPrice(view.saved, currency)}
          {view.percent ? ` (${view.percent}%)` : ""}
          {view.applies ? ` · con tu cupón de ${coupon}` : ""}
        </p>
      ) : null}
    </>
  );
}

/** El precio de la barra móvil: sigue al cupón igual que el de la ficha. */
export function ReservationBarPrice({
  price,
  originalPrice,
  currency,
  usdRate,
}: {
  price: number;
  originalPrice: number | null;
  currency: string;
  usdRate: number;
}) {
  const { reserved, couponPen } = useReservation();
  const view = pricing(price, originalPrice, currency, reserved, couponPen);
  const usd = formatUsdEquivalent(view.shown, currency, usdRate);
  return (
    <div className="min-w-0">
      <p className="font-display text-2xl font-extrabold leading-none text-white">{formatPrice(view.shown, currency)}</p>
      {usd ? <p className="mt-1 text-xs text-on-surface-variant">o {usd}</p> : null}
    </div>
  );
}

/** El botón de WhatsApp: con el cupón activo pide la reserva en vez de la consulta normal. */
export function ReservationWhatsappLink({
  href,
  reserveHref,
  label,
  reserveLabel,
  source,
  product,
  className,
  children,
}: Pick<ComponentProps<"a">, "className" | "children"> & {
  href: string;
  reserveHref: string;
  label: string;
  reserveLabel: string;
  source: string;
  product: string;
}) {
  const { reserved } = useReservation();
  return (
    <WhatsappLink
      href={reserved ? reserveHref : href}
      source={reserved ? `${source}_reserva` : source}
      product={product}
      className={className}
    >
      {children}
      {reserved ? reserveLabel : label}
    </WhatsappLink>
  );
}

/**
 * Tarjeta del aviso, común a la ficha y a la landing: lo único que cambia es
 * el texto y la acción (activar el check, o ir a la sección de laptops).
 */
function ToastCard({
  id,
  storageKey,
  amount,
  eyebrow,
  title,
  body,
  action,
  onDismiss,
  className,
}: {
  id: string;
  storageKey: string;
  /** Coupon amount shown big on the stub, e.g. "S/ 30". */
  amount: string;
  eyebrow: string;
  title: string;
  body: string;
  action: ReactNode;
  onDismiss: () => void;
  className: string;
}) {
  return (
    <div id={id} suppressHydrationWarning role="status" aria-live="polite" className={cn("animate-toast fixed z-50", className)}>
      {/* El aviso viene en el HTML del servidor y se pinta antes de que cargue
          el JS. Si ya se cerró en esta visita, este script lo oculta en el
          mismo instante (data-seen), sin esperar la hidratación. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem(${JSON.stringify(storageKey)})==="1")document.getElementById(${JSON.stringify(id)}).setAttribute("data-seen","")}catch(e){}`,
        }}
      />
      {/* Ticket: talón naranja con el monto, línea de corte y el mensaje. El
          drop-shadow va en el contenedor porque la máscara de las muescas
          recortaría un box-shadow. */}
      <div className="drop-shadow-[0_18px_28px_rgb(234_88_12/0.35)]">
        <div className="toast-ticket relative flex overflow-hidden rounded-[1.4rem] [background:linear-gradient(120deg,rgb(234_88_12/0.2),transparent_55%),rgb(20_11_4)]">
          <div className="flex w-[5.75rem] shrink-0 flex-col items-center justify-center gap-1 bg-[linear-gradient(160deg,#ffa24a_0%,#f2701a_55%,#d94f0a_100%)] px-2 py-4 text-white">
            <Icon name="deal" className="text-lg opacity-90" />
            <span className="text-[0.625rem] font-bold uppercase tracking-[0.22em] opacity-90">Cupón</span>
            <span className="whitespace-nowrap font-display text-[1.65rem] font-extrabold leading-none tracking-tight">{amount}</span>
          </div>
          <span aria-hidden className="my-3 w-0 shrink-0 border-l-2 border-dashed border-deal/45" />
          <div className="min-w-0 flex-1 py-4 pl-4 pr-11">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-deal">{eyebrow}</p>
            <p className="mt-1 text-base font-extrabold leading-snug text-white">{title}</p>
            <p className="mt-1 text-sm leading-snug text-white/70">{body}</p>
            {action}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar aviso"
            className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="text-lg" />
          </button>
          {/* Tiempo restante antes de que se cierre solo (12 s). */}
          <span aria-hidden className="toast-timer absolute inset-x-0 bottom-0 h-[3px] origin-left bg-deal-strong" />
        </div>
      </div>
    </div>
  );
}

const TOAST_ACTION =
  "mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-deal-strong px-4 text-sm font-bold text-white transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]";

/**
 * Abierto desde el primer render: el aviso va en el HTML del servidor para que
 * se vea en cuanto pinta la página, sin esperar al JS. Al hidratar solo se
 * cierra si ya se descartó en esta visita; se cierra solo a los 12 s (debe
 * llamar la atención, no tapar la página).
 */
function useToastState(storageKey: string) {
  const [open, setOpen] = useState(true);

  const dismiss = useCallback(() => {
    setOpen(false);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // sin sessionStorage (modo privado, bloqueado): se cierra igual
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey) === "1") setOpen(false);
    } catch {
      // se muestra igual
    }
  }, [storageKey]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(dismiss, 12000);
    return () => window.clearTimeout(timer);
  }, [open, dismiss]);

  return { open, dismiss };
}

/** Pestaña lateral del cupón en una laptop en camino; "Activar mi cupón" marca el check. */
export function ReservationToast() {
  const { reserved, setReserved, coupon } = useReservation();
  if (reserved) return null;

  return (
    <SideTab
      id="reserva-cupon"
      label={`Cupón de ${coupon} al reservar`}
      tabClassName="border-white/20 bg-[linear-gradient(160deg,#ffa24a_0%,#f2701a_55%,#d94f0a_100%)] text-white"
      tab={
        <>
          <Icon name="deal" className="text-base" />
          <span className="whitespace-nowrap font-display text-[0.8rem] font-extrabold leading-none tracking-tight">-{coupon.replace(/\s/g, "")}</span>
        </>
      }
    >
      {(close) => (
        <>
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-deal">Cupón de preventa</p>
          <p className="mt-1 text-base font-extrabold leading-snug">Resérvala y ahorra {coupon}</p>
          <p className="mt-1 text-sm leading-snug text-on-surface-variant">Llega en 10 a 15 días hábiles.</p>
          <button
            type="button"
            onClick={() => {
              setReserved(true);
              close();
            }}
            className={TOAST_ACTION}
          >
            Activar mi cupón <Icon name="arrow" />
          </button>
        </>
      )}
    </SideTab>
  );
}

/**
 * El mismo aviso en la landing, sin ficha donde activarlo: el botón lleva a la
 * sección de laptops (#laptops). Se muestra solo si hay laptops en camino.
 */
export function ReservationHomeToast({ inTransitCount, couponPen }: { inTransitCount: number; couponPen: number }) {
  const coupon = formatPrice(couponPen, "PEN");
  const storageKey = "reserva-toast:home";
  const { open, dismiss } = useToastState(storageKey);

  if (inTransitCount === 0 || !open) return null;

  return (
    <ToastCard
      id="reserva-toast"
      storageKey={storageKey}
      className="inset-x-4 bottom-4 md:inset-x-auto md:bottom-8 md:right-8 md:w-[24rem]"
      amount={coupon}
      eyebrow="Cupón de preventa"
      title="Laptops en preventa"
      body={
        inTransitCount === 1
          ? "Hay una laptop en preventa: resérvala antes de que llegue y activa tu cupón."
          : `Hay ${inTransitCount} laptops en preventa: reserva la tuya antes de que llegue y activa tu cupón.`
      }
      onDismiss={dismiss}
      action={
        <a href="#laptops" onClick={dismiss} className={TOAST_ACTION}>
          Ver las laptops <Icon name="arrow" />
        </a>
      }
    />
  );
}

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils/cn";

/**
 * Orange "ticket" chip announcing the reservation coupon of an in-transit
 * laptop. Shared by the catalogue cards and the hero carousel. `amount` is the
 * formatted coupon (e.g. "S/ 100"). Tilts back to straight when an ancestor
 * has the `group` class and is hovered.
 */
/** `small`: narrower on phones, for the two-per-row compact card. */
export function CouponTag({ amount, small = false, className }: { amount: string; small?: boolean; className?: string }) {
  return (
    <div
      aria-label={`Cupón de ${amount} al reservar`}
      className={cn(
        "coupon-tag coupon-shine relative flex shrink-0 -rotate-3 items-stretch overflow-hidden text-white drop-shadow-[0_6px_14px_rgb(234_88_12/0.45)] transition-transform duration-200 ease-out-strong group-hover:rotate-0",
        className,
      )}
    >
      <span className={cn("flex flex-col items-center justify-center gap-0.5 bg-black/20 text-[0.6rem] font-extrabold uppercase tracking-[0.18em]", small ? "px-1.5 sm:px-2" : "px-2")}>
        <Icon name="deal" className="text-base" />
        <span className={small ? "hidden sm:inline" : undefined}>Cupón</span>
      </span>
      <span className="coupon-tag__tear" aria-hidden />
      <span className={cn("flex flex-col justify-center whitespace-nowrap py-1.5 leading-none", small ? "px-2 sm:px-3" : "px-3")}>
        <span className={cn("font-display font-extrabold tracking-tight", small ? "text-[1.2rem] sm:text-[1.6rem]" : "text-[1.6rem]")}>-{amount}</span>
        <span className={cn("mt-1 text-[0.65rem] font-bold uppercase text-white/85", small ? "tracking-normal sm:tracking-wider" : "tracking-wider")}>al reservar</span>
      </span>
    </div>
  );
}

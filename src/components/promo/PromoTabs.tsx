import { getProducts } from "@/lib/repositories/products";
import { getCouponPen, getGiftLeft, getGiftPromo } from "@/lib/repositories/settings";
import { isInTransit } from "@/lib/types/product";
import { formatPrice } from "@/lib/utils/format";
import { GiftTab } from "./GiftTab";
import { CouponTab } from "./CouponTab";
import { SideTabStack } from "./SideTabStack";
import { HideOnProduct } from "./HideOnProduct";

/**
 * Pestañitas de promos en toda la tienda (menos la ficha, que tiene las suyas):
 * Xiaomi Tag si la promo está activa y el cupón si hay laptops en preventa.
 */
export async function PromoTabs() {
  let gift = false;
  let inTransit = false;
  let couponPen = 0;
  let left: number | null = null;
  try {
    const [giftOn, products, coupon, giftLeft] = await Promise.all([getGiftPromo(), getProducts(), getCouponPen(), getGiftLeft()]);
    gift = giftOn;
    left = giftLeft;
    inTransit = products.some(isInTransit);
    couponPen = coupon;
  } catch {
    // sin datos: no se muestran las pestañas, la página carga igual
  }
  const showCoupon = inTransit && couponPen > 0;
  if (!gift && !showCoupon) return null;
  return (
    <HideOnProduct>
      <SideTabStack mobileBottom="calc(1.5rem+env(safe-area-inset-bottom,0px))">
        {gift ? <GiftTab left={left} /> : null}
        {showCoupon ? <CouponTab coupon={formatPrice(couponPen, "PEN")} /> : null}
      </SideTabStack>
    </HideOnProduct>
  );
}

import { getGiftPromo } from "@/lib/repositories/settings";
import { isGiftPromoActive } from "@/lib/promo/gift";
import { GiftNotification } from "./GiftNotification";

/** Server slot: renders the Christmas gift notification only while the promo is on. */
export async function GiftNotice() {
  const promo = await getGiftPromo();
  return isGiftPromoActive(promo) ? <GiftNotification until={promo.until} /> : null;
}

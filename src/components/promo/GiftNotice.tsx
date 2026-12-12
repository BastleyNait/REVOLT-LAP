import { getGiftPromo } from "@/lib/repositories/settings";
import { GiftModal } from "./GiftModal";

/** Server slot for the product page: the Christmas gift modal, only while the promo is on. */
export async function GiftNotice() {
  return (await getGiftPromo()) ? <GiftModal /> : null;
}

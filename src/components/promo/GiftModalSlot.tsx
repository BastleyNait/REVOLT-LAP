import { getGiftLeft, getGiftPromo } from "@/lib/repositories/settings";
import { GiftModal } from "./GiftModal";

/** Server slot for the landing: the Christmas gift modal, only while the promo is on. */
export async function GiftModalSlot() {
  return (await getGiftPromo()) ? <GiftModal left={await getGiftLeft()} /> : null;
}

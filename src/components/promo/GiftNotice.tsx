import { getGiftLeft, getGiftPromo } from "@/lib/repositories/settings";
import { GiftTab } from "./GiftTab";

/** Server slot for the product page: the Xiaomi Tag side tab, only while the promo is on. */
export async function GiftNotice() {
  return (await getGiftPromo()) ? <GiftTab left={await getGiftLeft()} /> : null;
}

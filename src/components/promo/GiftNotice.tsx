import { getGiftPromo } from "@/lib/repositories/settings";
import { GiftNotification } from "./GiftNotification";

/** Server slot: renders the Christmas gift notification only while the promo is on. */
export async function GiftNotice() {
  return (await getGiftPromo()) ? <GiftNotification /> : null;
}

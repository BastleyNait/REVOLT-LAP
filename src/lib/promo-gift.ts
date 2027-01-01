/** Most Xiaomi Tags that can be typed in /admin/configuracion. */
export const GIFT_LEFT_MAX = 999;

/**
 * "Solo quedan 5 Xiaomi Tag". Without a saved number (null) it only says that
 * few are left, so the store never shows a made-up count.
 */
export function giftLeftLabel(left: number | null, noun = " Xiaomi Tag"): string {
  if (left === null) return `Quedan pocos${noun}`;
  return left === 1 ? `Solo queda 1${noun}` : `Solo quedan ${left}${noun}`;
}

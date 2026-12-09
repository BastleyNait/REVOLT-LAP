import { RESERVATION_COUPON_PEN, type Product } from "@/lib/types/product";
import { siteConfig } from "@/lib/config/site";
import { formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { GIFT_NAME } from "@/lib/promo/gift";

interface WhatsappOptions {
  phone?: string;
  message?: string;
  /** Absolute URL of the product page, appended so the seller has context. */
  productUrl?: string;
  /** Pedido de reserva de una laptop en camino con el cupón activado. */
  reserve?: boolean;
  /** Reservation coupon in soles (live value from the admin). */
  couponPen?: number;
  /** PEN per USD (live rate) for the dollar price in the message. */
  usdRate?: number;
  /** Promoción por Navidad activa: el mensaje menciona el regalo. */
  gift?: boolean;
}

/**
 * Blanks the customer fills in before sending: the two things the seller
 * always has to ask first (city → shipping or delivery; use → right model).
 */
const ASK_CITY = "Soy de: ";
const ASK_USE = "La usaría para: ";

/**
 * Build a `wa.me` deep link prefilled with the product the buyer is interested
 * in, addressed to the store's number (`siteConfig.whatsapp.phone`).
 * Only product/marketing data is encoded — never personal buyer data.
 */
export function buildWhatsappUrl(
  product: Pick<Product, "name" | "price" | "currency">,
  options: WhatsappOptions = {},
): string {
  const phone = (options.phone ?? siteConfig.whatsapp.phone).replace(/\D/g, "");
  const message = options.message ?? siteConfig.whatsapp.defaultMessage;

  const usd = formatUsdEquivalent(product.price, product.currency, options.usdRate);
  const priceLabel = usd
    ? `${formatPrice(product.price, product.currency)} (o ${usd} pagando en dólares)`
    : formatPrice(product.price, product.currency);
  const couponPen = options.couponPen ?? RESERVATION_COUPON_PEN;
  const lines = options.reserve
    ? [
        `Hola REVOLT, quiero RESERVAR esta laptop en preventa y aplicar mi cupón de ${formatPrice(couponPen, "PEN")}:`,
        `*${product.name}* — ${priceLabel}`,
        // El cupón es en soles: solo se muestra el precio final si el producto también lo está.
        ...(product.currency === "PEN"
          ? [`Precio con cupón: ${formatPrice(Math.max(product.price - couponPen, 0), "PEN")}`]
          : []),
      ]
    : [message, `*${product.name}* — ${priceLabel}`];
  if (options.gift) lines.push(`🎁 Vi la promoción por Navidad: ${GIFT_NAME} de regalo`);
  if (options.productUrl) lines.push(options.productUrl);
  lines.push("", ASK_CITY, ASK_USE);

  const endpoint = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${endpoint}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** Generic "contact us" WhatsApp link (navbar / footer), no specific product. */
export function generalWhatsappUrl(message: string = siteConfig.whatsapp.generalMessage): string {
  return `https://wa.me/${siteConfig.whatsapp.phone}?text=${encodeURIComponent(message)}`;
}

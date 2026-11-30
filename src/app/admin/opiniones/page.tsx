import { listReviewsForAdmin, reviewsEnabled } from "@/lib/repositories/reviews";
import { Stars } from "@/components/reviews/Stars";
import QRCode from "qrcode";
import { siteConfig } from "@/lib/config/site";
import { InviteShare } from "@/components/reviews/InviteShare";
import { OPEN_REVIEW_PREFIX } from "@/lib/repositories/reviews";
import { deleteReviewAction, toggleReviewAction } from "./actions";
import { LocalInviteForm, type LaptopOption } from "@/components/reviews/LocalInviteForm";
import { PendingInviteLink } from "@/components/reviews/PendingInviteLink";
import { getAllProductsAdmin } from "@/lib/repositories/products";
import { availability } from "@/lib/types/product";
import { formatPrice } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

const date = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Lima" }).format(new Date(iso));

/**
 * Admin list of review invites and reviews. Hiding is meant for spam or
 * insults — honest negative reviews are what make the positive ones credible.
 */
export default async function AdminReviewsPage() {
  const [rows, products] = await Promise.all([listReviewsForAdmin(), getAllProductsAdmin().catch(() => [])]);
  // QR of every unused personal invite, so a link can be sent again later.
  const pendingQr: Record<string, string> = {};
  await Promise.all(
    rows
      .filter((r) => !r.submitted_at && !r.order_code.startsWith(OPEN_REVIEW_PREFIX))
      .map(async (r) => {
        pendingQr[r.id] = await QRCode.toString(`${siteConfig.url}/opinar/${r.token}`, { type: "svg", errorCorrectionLevel: "M", margin: 1 });
      }),
  );
  // Sold-out first (they are the ones just sold), then the rest; newest first inside each group.
  const label = { "sold-out": "agotada", "in-stock": "en stock", incoming: "en preventa" } as const;
  const laptops: LaptopOption[] = [...products]
    .sort((a, b) => Number(availability(b) === "sold-out") - Number(availability(a) === "sold-out"))
    .map((p) => ({ id: p.id, name: p.name, soldOut: availability(p) === "sold-out", detail: `${formatPrice(p.price, p.currency)} · ${label[availability(p)]}` }));
  const submitted = rows.filter((r) => r.submitted_at);
  const pending = rows.length - submitted.length;
  // Enlace general para clientes anteriores (un solo enlace para todos).
  const openUrl = `${siteConfig.url}/opinar/clientes`;
  const openQr = await QRCode.toString(openUrl, { type: "svg", errorCorrectionLevel: "M", margin: 1 });
  const toApprove = rows.filter((r) => r.order_code.startsWith(OPEN_REVIEW_PREFIX) && r.submitted_at && !r.is_visible).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Opiniones</h1>
        <p className="mt-1 text-on-surface-variant">
          {submitted.length} publicadas o enviadas · {pending} invitaciones sin usar. Cada PDF de envío crea una invitación con QR único.
        </p>
      </div>

      {!reviewsEnabled ? (
        <p className="rounded-2xl border border-error/40 bg-error/10 p-4 text-sm">Supabase no está configurado en este entorno.</p>
      ) : null}

      <section className="glass space-y-4 rounded-3xl p-5 md:p-6">
        <div>
          <h2 className="text-xl font-extrabold">Opinión de una venta en persona</h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Para las entregas en Arequipa (sin PDF de envío): elige la laptop, escribe el nombre del cliente y se crea su enlace único con QR.
            Su opinión sale publicada como compra verificada.
          </p>
        </div>
        <LocalInviteForm laptops={laptops} />
      </section>

      <section className="glass flex flex-col gap-5 rounded-3xl p-5 sm:flex-row sm:items-center md:p-6">
        <div
          aria-label="Código QR del enlace para clientes anteriores"
          className="h-36 w-36 shrink-0 rounded-xl bg-white p-2 [&>svg]:h-full [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: openQr }}
        />
        <div className="min-w-0 space-y-3">
          <h2 className="text-xl font-extrabold">Enlace para clientes anteriores</h2>
          <p className="text-sm text-on-surface-variant">
            Un solo enlace para compartir con todos los que compraron antes de las cartas con QR. Sus opiniones llegan ocultas: las
            publicas aquí abajo con «Publicar».{toApprove ? ` Tienes ${toApprove} por aprobar.` : ""}
          </p>
          <a href={openUrl} target="_blank" rel="noreferrer" className="block break-all text-sm font-semibold text-primary underline underline-offset-2">
            {openUrl.replace(/^https?:\/\//, "")}
          </a>
          <InviteShare url={openUrl} customerName="" laptop="" />
        </div>
      </section>

      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="glass flex flex-col gap-4 rounded-3xl p-5 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-bold">{row.customer_name}</span>
                <span className="text-xs text-on-surface-variant">
                  {row.order_code} · {row.laptop} {row.city ? `· ${row.city}` : ""}
                </span>
              </p>
              {row.submitted_at ? (
                <>
                  <div className="mt-2 flex items-center gap-3">
                    <Stars value={row.rating ?? 0} size="sm" />
                    <span className="text-xs text-on-surface-variant">
                      {date(row.submitted_at)} · como «{row.author_name}»
                    </span>
                  </div>
                  {row.comment ? <p className="mt-2 leading-relaxed">“{row.comment}”</p> : null}
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm text-on-surface-variant">Enlace creado el {date(row.created_at)} · aún no opina</p>
                  {pendingQr[row.id] ? (
                    <PendingInviteLink
                      url={`${siteConfig.url}/opinar/${row.token}`}
                      qrSvg={pendingQr[row.id]}
                      customerName={row.customer_name}
                      laptop={row.laptop}
                    />
                  ) : null}
                </>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {row.submitted_at ? (
                <>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${row.is_visible ? "bg-primary/15 text-primary" : "bg-white/10 text-on-surface-variant"}`}
                  >
                    {row.is_visible ? "Publicada" : row.order_code.startsWith(OPEN_REVIEW_PREFIX) ? "Por aprobar" : "Oculta"}
                  </span>
                  <form action={toggleReviewAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="visible" value={String(!row.is_visible)} />
                    <button type="submit" className="min-h-10 rounded-full border border-white/15 px-4 text-sm font-semibold hover:bg-white/10">
                      {row.is_visible ? "Ocultar" : "Publicar"}
                    </button>
                  </form>
                </>
              ) : null}
              <form action={deleteReviewAction}>
                <input type="hidden" name="id" value={row.id} />
                <button type="submit" className="min-h-10 rounded-full px-4 text-sm font-semibold text-error hover:bg-error/10">
                  Eliminar
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
      {!rows.length && reviewsEnabled ? <p className="text-on-surface-variant">Todavía no hay invitaciones. Genera un PDF en Envíos.</p> : null}
    </div>
  );
}

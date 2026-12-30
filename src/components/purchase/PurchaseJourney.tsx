"use client";

import "./purchase.css";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { BadgeCheck, CheckCheck, KeyRound, LockKeyhole, MapPin, Package, Play, Receipt, Wallet } from "lucide-react";
import { useScrollProgress } from "@/components/fx/scroll-fx";
import { Icon } from "@/components/ui/Icon";

/**
 * "El viaje de tu compra" (/como-comprar): a pinned section that walks through
 * the four purchase steps while a phone shows the WhatsApp-style chat of each
 * one and a bar shows how much the buyer has paid so far. Scroll position →
 * step (data-step on the section; is-on/is-past on [data-i] nodes); the rest is CSS.
 * Every chat fills the phone: the bubble with .pj-grow takes whatever height is
 * left, so there is no gap at any size. .pj-x bubbles only show on PC
 * (.pj-x--fit, also on phones tall enough).
 */

const SHOT_SIZES = "(min-width: 1600px) 30rem, (min-width: 1024px) 19rem, 50vw";

export interface JourneyStep {
  icon: string;
  title: string;
  body: string;
}

export interface JourneyProduct {
  name: string;
  photo: string;
  thumbs: string[];
  price: string;
  priceValue: number;
}

export function PurchaseJourney({
  steps,
  product,
  deposit,
  balance,
  balanceHours,
  methods,
  carrier,
  boxPhoto,
  agencyPhoto,
}: {
  steps: readonly JourneyStep[];
  product: JourneyProduct | null;
  deposit: string;
  balance: string | null;
  balanceHours: number;
  methods: string;
  carrier: string;
  /** Real shipment photos (personal data already hidden). */
  boxPhoto: string;
  agencyPhoto: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const last = useRef(-1);
  const n = steps.length;
  const depositShare = product ? Math.min(0.5, Math.max(0.04, Number(deposit.replace(/[^\d.]/g, "")) / product.priceValue)) : 0.08;

  useScrollProgress(ref, "pin", (p, el) => {
    const step = Math.min(n - 1, Math.floor(p * n));
    if (step === last.current) return;
    last.current = step;
    el.dataset.step = String(step);
    el.querySelectorAll<HTMLElement>("[data-i]").forEach((node) => {
      const i = Number(node.dataset.i);
      node.classList.toggle("is-on", i === step);
      node.classList.toggle("is-past", i < step);
    });
  });

  const money = [
    { amount: "S/ 0", text: "Todavía no pagas nada: primero ves fotos y video del equipo." },
    { amount: deposit, text: "Solo el adelanto, y se descuenta del precio de la laptop." },
    { amount: deposit, text: "Sigues con el adelanto, pero ya viste tu laptop embalada y la guía a tu nombre." },
    { amount: product?.price ?? "Total", text: "Recién ahora pagas el saldo y recoges tu laptop." },
  ];

  return (
    <section
      ref={ref}
      id="paso-a-paso"
      aria-labelledby="paso-a-paso-title"
      data-step="0"
      className="pj"
      style={{ "--n": n, "--dep": depositShare } as CSSProperties}
    >
      <div className="pj__pin">
        <div className="pj__wrap">
          <div className="pj__text">
            <p className="pj-eyebrow">El viaje de tu compra</p>
            <h2 id="paso-a-paso-title" className="pj__h2">
              Así compras <span className="pj-grad">sin arriesgar tu dinero</span>
            </h2>

            <div aria-hidden className="pj-route">
              <span className="pj-route__line">
                <span />
              </span>
              {steps.map((step, i) => (
                <span key={step.title} data-i={i} className={`pj-route__stop${i === 0 ? " is-on" : ""}`}>
                  <Icon name={step.icon} />
                </span>
              ))}
            </div>

            <ol className="pj-steps">
              {steps.map((step, i) => (
                <li key={step.title} data-i={i} className={`pj-step${i === 0 ? " is-on" : ""}`}>
                  <span className="pj-step__num">Paso {i + 1} de {n}</span>
                  <h3 className="pj-step__title">{step.title}</h3>
                  <p className="pj-step__body">{step.body}</p>
                </li>
              ))}
            </ol>

            <div className="pj-money">
              <div className="pj-money__head">
                <span>Lo que llevas pagado</span>
                <span className="pj-money__amounts">
                  {money.map((m, i) => (
                    <b key={i} data-i={i} className={i === 0 ? "is-on" : undefined}>
                      {m.amount}
                    </b>
                  ))}
                </span>
              </div>
              <div aria-hidden className="pj-money__bar">
                <span className="pj-money__fill" />
                <span className="pj-money__mark" />
              </div>
              <p className="pj-money__texts">
                {money.map((m, i) => (
                  <span key={i} data-i={i} className={i === 0 ? "is-on" : undefined}>
                    {m.text}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div aria-hidden className="pj-phone">
            <div className="pj-phone__glow" />
            <div className="pj-phone__body">
              <div className="pj-phone__notch" />
              <div className="pj-chat__head">
                <span className="pj-chat__avatar">R</span>
                <span>
                  <b>REVOLT</b>
                  <small>en línea</small>
                </span>
              </div>

              <div className="pj-chat">
                {/* 1 · Elige y escríbenos */}
                <div data-i={0} className="pj-screen is-on">
                  {product ? (
                    <div className="pj-b pj-b--me pj-card pj-grow" style={{ "--k": 0 } as CSSProperties}>
                      <span className="pj-card__img">
                        <Image src={product.photo} alt="" fill sizes={SHOT_SIZES} className="object-cover" />
                      </span>
                      <span className="pj-card__text">
                        <span className="pj-card__name">{product.name}</span>
                        <span className="pj-card__price">{product.price}</span>
                        <span>¿Sigue disponible? 👀</span>
                      </span>
                    </div>
                  ) : (
                    <p className="pj-b pj-b--me" style={{ "--k": 0 } as CSSProperties}>Hola, me interesa una laptop 👋</p>
                  )}
                  <p className="pj-b pj-b--them" style={{ "--k": 1 } as CSSProperties}>¡Hola! Sí 🙌 Te mando más fotos y un video del equipo.</p>
                  {product && product.thumbs.length ? (
                    <div className="pj-b pj-b--them pj-thumbs pj-x" style={{ "--k": 2 } as CSSProperties}>
                      {product.thumbs.slice(0, 3).map((src, i, all) => (
                        <span key={src} className="pj-thumbs__img">
                          <Image src={src} alt="" fill sizes="160px" className="object-cover" />
                          {i === all.length - 1 ? (
                            <span className="pj-thumbs__play">
                              <Play />
                            </span>
                          ) : null}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <p className="pj-b pj-b--me pj-x" style={{ "--k": 3 } as CSSProperties}>Me convence, la quiero 🙌</p>
                </div>

                {/* 2 · Separa tu laptop */}
                <div data-i={1} className="pj-screen">
                  <p className="pj-b pj-b--them pj-x pj-x--fit" style={{ "--k": 0 } as CSSProperties}>
                    La separas con {deposit} de adelanto: {methods}.
                  </p>
                  <div className="pj-b pj-b--me pj-pay" style={{ "--k": 1 } as CSSProperties}>
                    <span className="pj-pay__icon">
                      <Wallet />
                    </span>
                    <span>
                      <small>Adelanto enviado</small>
                      <b>{deposit}</b>
                    </span>
                    <CheckCheck className="pj-pay__ok" />
                  </div>
                  {product ? (
                    <div className="pj-b pj-b--them pj-shot pj-grow pj-x" style={{ "--k": 2 } as CSSProperties}>
                      <Image src={product.photo} alt="" fill sizes={SHOT_SIZES} className="object-cover" />
                      <span className="pj-shot__label">
                        <LockKeyhole /> Separada para ti
                      </span>
                    </div>
                  ) : null}
                  <p className="pj-b pj-b--them" style={{ "--k": 3 } as CSSProperties}>
                    ¡Listo! Tu laptop quedó separada ✅ El adelanto se descuenta del precio.
                  </p>
                </div>

                {/* 3 · Te mostramos el envío */}
                <div data-i={2} className="pj-screen pj-screen--ship">
                  <p className="pj-b pj-b--them pj-x" style={{ "--k": 0 } as CSSProperties}>Ya embalamos tu laptop, mira 👇</p>
                  <div className="pj-b pj-b--them pj-shot pj-grow" style={{ "--k": 1 } as CSSProperties}>
                    <Image src={boxPhoto} alt="" fill sizes={SHOT_SIZES} className="object-cover" style={{ objectPosition: "50% 60%", transform: "scale(1.3)", transformOrigin: "50% 92%" }} />
                    <span className="pj-shot__play">
                      <Play />
                    </span>
                    <span className="pj-shot__label">
                      <Package /> Tu laptop, embalada
                    </span>
                  </div>
                  <div className="pj-b pj-b--them pj-guide" style={{ "--k": 2 } as CSSProperties}>
                    <span className="pj-guide__title">
                      <Receipt /> Guía de envío · {carrier}
                    </span>
                    <span><small>A nombre de</small> Tú</span>
                    <span><small>Destino</small> Tu ciudad</span>
                    <span className="pj-guide__code" />
                  </div>
                  <p className="pj-b pj-b--them" style={{ "--k": 3 } as CSSProperties}>
                    Ya va en camino 📦 Tienes {balanceHours} h para pagar el saldo.
                  </p>
                </div>

                {/* 4 · Pagas el saldo y recoges */}
                <div data-i={3} className="pj-screen">
                  <p className="pj-b pj-b--me" style={{ "--k": 0 } as CSSProperties}>
                    Saldo pagado ✅ {balance ? <b>{balance}</b> : null}
                  </p>
                  <div className="pj-b pj-b--them pj-key" style={{ "--k": 1 } as CSSProperties}>
                    <KeyRound />
                    <span>
                      <small>Tu clave de retiro</small>
                      <b>• • • •</b>
                    </span>
                  </div>
                  <div className="pj-b pj-b--them pj-shot pj-grow pj-x" style={{ "--k": 2 } as CSSProperties}>
                    <Image src={agencyPhoto} alt="" fill sizes={SHOT_SIZES} className="object-cover" style={{ objectPosition: "50% 45%" }} />
                    <span className="pj-shot__label">
                      <Package /> Envío real en agencia {carrier}
                    </span>
                  </div>
                  <p className="pj-b pj-b--them" style={{ "--k": 3 } as CSSProperties}>
                    <MapPin /> Recógela en tu agencia {carrier}. ¡Disfrútala!
                  </p>
                  <p className="pj-b pj-b--them pj-b--small pj-x pj-x--fit" style={{ "--k": 4 } as CSSProperties}>
                    <BadgeCheck /> Boleta electrónica enviada
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

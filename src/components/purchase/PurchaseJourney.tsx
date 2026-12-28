"use client";

import "./purchase.css";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { BadgeCheck, CheckCheck, KeyRound, MapPin, Package, Play, Receipt, Wallet } from "lucide-react";
import { useScrollProgress } from "@/components/fx/scroll-fx";
import { Icon } from "@/components/ui/Icon";

/**
 * "El viaje de tu compra" (/como-comprar): a pinned section that walks through
 * the four purchase steps while a phone shows the WhatsApp-style chat of each
 * one and a bar shows how much the buyer has paid so far. Scroll position →
 * step (data-step on the section; is-on/is-past on [data-i] nodes); the rest is CSS.
 */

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
}: {
  steps: readonly JourneyStep[];
  product: JourneyProduct | null;
  deposit: string;
  balance: string | null;
  balanceHours: number;
  methods: string;
  carrier: string;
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
                    <div className="pj-b pj-b--me pj-card" style={{ "--k": 0 } as CSSProperties}>
                      <span className="pj-card__img">
                        <Image src={product.photo} alt="" fill sizes="220px" className="object-cover" />
                      </span>
                      <span className="pj-card__name">{product.name}</span>
                      <span className="pj-card__price">{product.price}</span>
                      <span>¿Sigue disponible? 👀</span>
                    </div>
                  ) : (
                    <p className="pj-b pj-b--me" style={{ "--k": 0 } as CSSProperties}>Hola, me interesa una laptop 👋</p>
                  )}
                  <p className="pj-b pj-b--them" style={{ "--k": 1 } as CSSProperties}>¡Hola! Sí 🙌 Te mando más fotos y un video del equipo.</p>
                  {product && product.thumbs.length ? (
                    <div className="pj-b pj-b--them pj-thumbs" style={{ "--k": 2 } as CSSProperties}>
                      {product.thumbs.slice(0, 3).map((src, i) => (
                        <span key={src} className="pj-thumbs__img">
                          <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                          {i === 2 ? (
                            <span className="pj-thumbs__play">
                              <Play className="h-4 w-4" />
                            </span>
                          ) : null}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* 2 · Separa tu laptop */}
                <div data-i={1} className="pj-screen">
                  <div className="pj-b pj-b--me pj-pay" style={{ "--k": 0 } as CSSProperties}>
                    <span className="pj-pay__icon">
                      <Wallet className="h-5 w-5" />
                    </span>
                    <span>
                      <small>Adelanto enviado</small>
                      <b>{deposit}</b>
                    </span>
                    <CheckCheck className="pj-pay__ok h-5 w-5" />
                  </div>
                  <p className="pj-b pj-b--me pj-b--small" style={{ "--k": 1 } as CSSProperties}>{methods}</p>
                  <p className="pj-b pj-b--them" style={{ "--k": 2 } as CSSProperties}>
                    ¡Listo! Tu laptop quedó separada ✅ El adelanto se descuenta del precio.
                  </p>
                </div>

                {/* 3 · Te mostramos el envío */}
                <div data-i={2} className="pj-screen">
                  <div className="pj-b pj-b--them pj-video" style={{ "--k": 0 } as CSSProperties}>
                    {product ? <Image src={product.thumbs[1] ?? product.photo} alt="" fill sizes="240px" className="object-cover" /> : null}
                    <span className="pj-video__play">
                      <Play className="h-6 w-6" />
                    </span>
                    <span className="pj-video__label">
                      <Package className="h-3.5 w-3.5" /> Tu laptop, embalada
                    </span>
                  </div>
                  <div className="pj-b pj-b--them pj-guide" style={{ "--k": 1 } as CSSProperties}>
                    <span className="pj-guide__title">
                      <Receipt className="h-4 w-4" /> Guía de envío · {carrier}
                    </span>
                    <span><small>A nombre de</small> Tú</span>
                    <span><small>Destino</small> Tu ciudad</span>
                    <span className="pj-guide__code" />
                  </div>
                  <p className="pj-b pj-b--them" style={{ "--k": 2 } as CSSProperties}>
                    Ya va en camino 📦 Tienes {balanceHours} h para pagar el saldo.
                  </p>
                </div>

                {/* 4 · Pagas el saldo y recoges */}
                <div data-i={3} className="pj-screen">
                  <p className="pj-b pj-b--me" style={{ "--k": 0 } as CSSProperties}>
                    Saldo pagado ✅ {balance ? <b>{balance}</b> : null}
                  </p>
                  <div className="pj-b pj-b--them pj-key" style={{ "--k": 1 } as CSSProperties}>
                    <KeyRound className="h-6 w-6" />
                    <span>
                      <small>Tu clave de retiro</small>
                      <b>• • • •</b>
                    </span>
                  </div>
                  <p className="pj-b pj-b--them" style={{ "--k": 2 } as CSSProperties}>
                    <MapPin className="inline h-4 w-4" /> Recógela en tu agencia {carrier}. ¡Disfrútala!
                  </p>
                  <p className="pj-b pj-b--them pj-b--small" style={{ "--k": 3 } as CSSProperties}>
                    <BadgeCheck className="inline h-4 w-4" /> Boleta electrónica enviada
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

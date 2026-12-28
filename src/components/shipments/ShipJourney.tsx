"use client";

import "./shipments.css";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { FileText, KeyRound, MapPin, Package, Plane, Truck } from "lucide-react";
import { useScrollProgress } from "@/components/fx/scroll-fx";

/**
 * "Así viaja tu laptop" (/nuestros-envios): a pinned section where a box
 * travels from the origin city to "tu ciudad" with the scroll, through four
 * stages. Each stage brings in a card with a real photo from a past shipment
 * (labels, guide, Shalom tickets) or, for the pickup, a drawn key card.
 * Scroll → --p (box position) and data-step / is-on / is-past; the rest is CSS.
 */

export interface ShipStage {
  title: string;
  body: string;
}

export interface ShipJourneyPhotos {
  labels?: string;
  guide?: string;
  tickets: string[];
}

const ICONS = [Package, FileText, Plane, KeyRound];

export function ShipJourney({
  stages,
  photos,
  origin,
  carrier,
}: {
  stages: ShipStage[];
  photos: ShipJourneyPhotos;
  origin: string;
  carrier: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const last = useRef(-1);
  const n = stages.length;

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

  return (
    <section ref={ref} aria-labelledby="como-llega" data-step="0" className="sj" style={{ "--n": n } as CSSProperties}>
      <div className="sj__pin">
        <div className="sj__wrap">
          <div className="sj__text">
            <p className="sj-eyebrow">Del taller a tu agencia</p>
            <h2 id="como-llega" className="sj__h2">
              Así viaja tu laptop <span className="sj-grad">hasta tu ciudad</span>
            </h2>

            {/* The road: the box rides on --p from the origin to "tu ciudad". */}
            <div aria-hidden className="sj-track">
              <span className="sj-track__end">
                <MapPin /> {origin}
              </span>
              <span className="sj-track__road">
                <span className="sj-track__fill" />
                {stages.map((stage, i) => (
                  <span key={stage.title} data-i={i} className={`sj-track__dot${i === 0 ? " is-on" : ""}`} style={{ "--k": i } as CSSProperties} />
                ))}
                <span className="sj-track__mover">
                  <span className="sj-box">
                    {ICONS.slice(0, n).map((StageIcon, i) => (
                      <StageIcon key={i} data-i={i} className={`sj-box__icon${i === 0 ? " is-on" : ""}`} />
                    ))}
                    <span className="sj-box__trail" />
                  </span>
                </span>
              </span>
              <span className="sj-track__end sj-track__end--to">
                <MapPin /> Tu ciudad
              </span>
            </div>

            <ol className="sj-steps">
              {stages.map((stage, i) => (
                <li key={stage.title} data-i={i} className={`sj-step${i === 0 ? " is-on" : ""}`}>
                  <span className="sj-step__num">
                    Etapa {i + 1} de {n}
                  </span>
                  <h3 className="sj-step__title">{stage.title}</h3>
                  <p className="sj-step__body">{stage.body}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Evidence: one card per stage; earlier ones stay stacked behind. */}
          <div aria-hidden className="sj-stack">
            <div className="sj-stack__glow" />

            <figure data-i={0} className="sj-card is-on" style={{ "--r": "-3deg" } as CSSProperties}>
              <span className="sj-card__photo">
                {photos.labels ? (
                  <Image src={photos.labels} alt="" fill sizes="(min-width: 1024px) 26rem, 80vw" className="object-cover" />
                ) : (
                  <Package className="sj-card__fallback" />
                )}
              </span>
              <figcaption>Envío real · caja con etiquetas</figcaption>
              <span className="sj-sticker">FRÁGIL en cada cara</span>
            </figure>

            <figure data-i={1} className="sj-card" style={{ "--r": "2.5deg" } as CSSProperties}>
              <span className="sj-card__photo">
                {photos.guide ? (
                  <Image src={photos.guide} alt="" fill sizes="(min-width: 1024px) 26rem, 80vw" className="object-cover" style={{ objectPosition: "50% 30%" }} />
                ) : (
                  <FileText className="sj-card__fallback" />
                )}
              </span>
              <figcaption>Datos personales ocultos</figcaption>
              <span className="sj-sticker">Guía a tu nombre</span>
            </figure>

            <figure data-i={2} className="sj-card sj-card--tickets" style={{ "--r": "-2deg" } as CSSProperties}>
              <span className="sj-card__tickets">
                {photos.tickets.length ? (
                  photos.tickets.slice(0, 2).map((src) => (
                    <span key={src} className="sj-ticket">
                      <Image src={src} alt="" fill sizes="(min-width: 1024px) 24rem, 76vw" className="object-contain" />
                    </span>
                  ))
                ) : (
                  <Plane className="sj-card__fallback" />
                )}
              </span>
              <figcaption>Tickets reales de {carrier}</figcaption>
              <span className="sj-sticker">
                <Plane /> Aéreo o <Truck /> terrestre
              </span>
            </figure>

            <figure data-i={3} className="sj-card sj-card--key" style={{ "--r": "3deg" } as CSSProperties}>
              <span className="sj-key">
                <span className="sj-key__icon">
                  <KeyRound />
                </span>
                <small>Clave de retiro</small>
                <b>• • • •</b>
                <span className="sj-key__place">
                  <MapPin /> Agencia {carrier} · tu ciudad
                </span>
              </span>
              <figcaption>Te la damos al pagar el saldo</figcaption>
              <span className="sj-stamp">¡Lista para recoger!</span>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

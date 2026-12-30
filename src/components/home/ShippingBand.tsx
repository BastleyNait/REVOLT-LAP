import { COVERAGE_CITIES, realShipments, SHIPPING_ORIGIN } from "@/lib/config/shipments";
import { siteConfig } from "@/lib/config/site";
import { Scene } from "@/components/fx/Scene";
import { ShipmentsMap } from "@/components/shipments/ShipmentsMap";
import { RealShipmentsSlider } from "./RealShipmentsSlider";

/** Home preview of /nuestros-envios: the live map, the times and the slide-to-go control. */
export function ShippingBand() {
  const { carrier, transitDays, free } = siteConfig.shipping;
  const { hero } = siteConfig.home;
  const transit = `${transitDays.min} a ${transitDays.max} días hábiles`;

  return (
    <Scene mode="pass" labelledBy="envios-title" className="hm-ship">
      <div>
        <p className="eyebrow">Envíos por {carrier}</p>
        <h2 id="envios-title" className="mt-4 text-[2rem] font-black leading-[1.03] tracking-tight md:text-[3.2rem]">
          Tu laptop llega <span className="brand-grad">a todo el Perú</span>
        </h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-on-surface-variant">
          Sale de {SHIPPING_ORIGIN.city} embalada y con guía a tu nombre. A Lima llega en {transit}; a la mayoría de ciudades, en un plazo
          similar.{free ? ` ${hero.freeShipping.title} ${hero.freeShipping.note}.` : ""}
        </p>
        <div className="mt-7">
          <RealShipmentsSlider href="/nuestros-envios" label={hero.shipmentsLink} hint={hero.shipmentsHint} />
        </div>
      </div>
      <div className="hm-ship__map">
        <ShipmentsMap shipments={realShipments} coverage={COVERAGE_CITIES} highlightNote={transit} className="w-full" />
      </div>
    </Scene>
  );
}

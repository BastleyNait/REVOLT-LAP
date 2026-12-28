import { PERU_MAP, projectPeru } from "@/lib/geo/peru";
import { SHIPPING_ORIGIN, type CoverageCity, type RealShipment } from "@/lib/config/shipments";

/** Arc from (ox, oy) to (x, y), bulging towards the inland side. */
function arc(ox: number, oy: number, x: number, y: number, factor: number): string {
  const mx = (ox + x) / 2, my = (oy + y) / 2;
  let nx = -(y - oy), ny = x - ox;
  const len = Math.hypot(nx, ny) || 1;
  nx /= len; ny /= len;
  if (nx < 0) { nx = -nx; ny = -ny; }
  const bend = Math.min(160, len * factor);
  return `M ${ox} ${oy} Q ${mx + nx * bend} ${my + ny * bend} ${x} ${y}`;
}

/**
 * Peru from Arequipa. Two layers, kept visually apart (see the legend on the
 * page): faint lines and small dots for the coverage (cities Shalom reaches),
 * and bright arcs + pulsing dots for real shipments with photos. Static SVG;
 * the only motion is CSS, off with reduced motion.
 */
export function ShipmentsMap({
  shipments,
  coverage = [],
  highlightNote,
  className,
}: {
  shipments: RealShipment[];
  coverage?: CoverageCity[];
  /** Shown under highlighted coverage cities, e.g. "2 a 3 días". */
  highlightNote?: string;
  className?: string;
}) {
  const [ox, oy] = projectPeru(SHIPPING_ORIGIN.coords);
  // One marker per city, even with several shipments to it.
  const cities = new Map<string, RealShipment>();
  for (const s of shipments) if (s.city !== SHIPPING_ORIGIN.city && !cities.has(s.city)) cities.set(s.city, s);
  const reach = coverage.filter((c) => !cities.has(c.city) && c.city !== SHIPPING_ORIGIN.city);

  return (
    <svg
      viewBox={`-60 -10 ${PERU_MAP.width + 160} ${PERU_MAP.height + 20}`}
      className={className}
      role="img"
      aria-label={`Mapa del Perú: envíos desde ${SHIPPING_ORIGIN.city} a todo el país. Envíos con fotos a ${[...cities.keys()].join(", ")}.`}
    >
      <style>{`
        .ship-pulse{transform-box:fill-box;transform-origin:center;animation:shipPulse 2.4s ease-out infinite}
        @keyframes shipPulse{0%{transform:scale(.4);opacity:.9}100%{transform:scale(2.6);opacity:0}}
        .ship-reach{stroke-dasharray:3 10;animation:shipFlow 2.8s linear infinite}
        @keyframes shipFlow{to{stroke-dashoffset:-26}}
        .ship-dot{animation:shipTwinkle 3.6s ease-in-out infinite}
        @keyframes shipTwinkle{0%,100%{opacity:.55}50%{opacity:1}}
        @media (prefers-reduced-motion: reduce){.ship-pulse{animation:none;opacity:0}.ship-reach,.ship-dot{animation:none}}
      `}</style>
      <path d={PERU_MAP.d} fill="rgb(18 180 128 / 0.08)" stroke="#12B480" strokeWidth={3} strokeLinejoin="round" />

      {/* Coverage: faint lines + small dots */}
      {reach.map((c) => {
        const [x, y] = projectPeru(c.coords);
        return (
          <path
            key={`reach-${c.city}`}
            className="ship-reach"
            d={arc(ox, oy, x, y, 0.12)}
            fill="none"
            stroke="#12B480"
            strokeWidth={c.highlight ? 4 : 2.5}
            strokeLinecap="round"
            opacity={c.highlight ? 0.55 : 0.22}
          />
        );
      })}
      {reach.map((c, i) => {
        const [x, y] = projectPeru(c.coords);
        const left = c.labelSide === "left";
        return (
          <g key={`dot-${c.city}`}>
            <circle
              className="ship-dot"
              style={{ animationDelay: `${(i % 6) * 0.6}s` }}
              cx={x}
              cy={y}
              r={c.highlight ? 13 : 8}
              fill={c.highlight ? "#0b3a2b" : "#0b2a20"}
              stroke="#5ff2b8"
              strokeWidth={c.highlight ? 4 : 3}
            />
            {c.highlight ? (
              <>
                <text x={left ? x - 26 : x + 26} y={y + 8} textAnchor={left ? "end" : "start"} fill="#ffffff" style={{ font: "700 40px var(--font-body), sans-serif" }}>
                  {c.city}
                </text>
                {highlightNote ? (
                  <text x={left ? x - 26 : x + 26} y={y + 42} textAnchor={left ? "end" : "start"} fill="#5ff2b8" style={{ font: "600 26px var(--font-body), sans-serif" }}>
                    {highlightNote}
                  </text>
                ) : null}
              </>
            ) : null}
          </g>
        );
      })}

      {/* Real shipments with photos */}
      {[...cities.values()].map((s) => {
        const [x, y] = projectPeru(s.coords);
        return <path key={`arc-${s.city}`} d={arc(ox, oy, x, y, 0.22)} fill="none" stroke="#12B480" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" opacity={0.95} />;
      })}

      {[...cities.values()].map((s) => {
        const [x, y] = projectPeru(s.coords);
        const left = s.labelSide === "left";
        return (
          <g key={`city-${s.city}`}>
            <circle className="ship-pulse" cx={x} cy={y} r={16} fill="none" stroke="#12B480" strokeWidth={4} />
            <circle cx={x} cy={y} r={15} fill="#12B480" stroke="#010201" strokeWidth={4} />
            <text
              x={left ? x - 28 : x + 28}
              y={y + 13}
              textAnchor={left ? "end" : "start"}
              fill="#12B480"
              style={{ font: "700 40px var(--font-body), sans-serif" }}
            >
              {s.city}
            </text>
          </g>
        );
      })}

      {/* Origin */}
      <circle className="ship-pulse" cx={ox} cy={oy} r={18} fill="none" stroke="#ffffff" strokeWidth={4} />
      <circle cx={ox} cy={oy} r={17} fill="#ffffff" stroke="#010201" strokeWidth={4} />
      <text x={ox - 28} y={oy - 6} textAnchor="end" fill="#ffffff" style={{ font: "700 40px var(--font-body), sans-serif" }}>
        {SHIPPING_ORIGIN.city}
      </text>
      <text
        x={ox - 28}
        y={oy + 30}
        textAnchor="end"
        fill="rgb(255 255 255 / 0.6)"
        style={{ font: "600 24px var(--font-body), sans-serif", letterSpacing: "4px" }}
      >
        ORIGEN
      </text>
    </svg>
  );
}

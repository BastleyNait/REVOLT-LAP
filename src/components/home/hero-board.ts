/**
 * Pistas de la "placa REVOLT": la laptop destacada es el chip y de sus cuatro
 * lados salen pistas de circuito. Unidades: el lado del chip mide 1000 y el
 * centro es (0,0). Todo es determinista (sin Math.random) para que servidor y
 * navegador dibujen lo mismo.
 */
export type Point = readonly [number, number];
type Trace = { points: [Point, Point, Point, Point]; node: boolean };

const HALF = 500;
const PINS = [-400, -300, -200, -100, 0, 100, 200, 300, 400];
/**
 * Largo de cada pista por lado (índice = pin). Más de 2000 se sale de la pantalla.
 * A la izquierda, las cuatro de arriba llegan hasta el logo y las demás se
 * quedan en el espacio entre columnas, para no pasar por detrás del texto.
 */
const REACH = {
  left: [2500, 1690, 1900, 1240, 770, 790, 760, 800, 830],
  right: [1500, 2300, 1180, 2300, 960, 2300, 1260, 2300, 1420],
  top: [1400, 960, 1400, 800, 1400, 860, 1400, 920, 1400],
  bottom: [1400, 900, 1400, 1010, 1400, 830, 1400, 940, 1400],
} as const;
type Side = keyof typeof REACH;

/** (distancia hacia afuera, posición a lo largo del lado) → x,y según el lado. */
const place: Record<Side, (out: number, along: number) => Point> = {
  left: (o, a) => [-o, a],
  right: (o, a) => [o, a],
  top: (o, a) => [a, -o],
  bottom: (o, a) => [a, o],
};

function trace(side: Side, i: number): Trace {
  const pin = PINS[i];
  const reach = REACH[side][i];
  // Las de los extremos doblan antes: así las diagonales nunca se cruzan.
  const tight = side === "left" && pin >= 0;
  const straight = HALF + 90 + (400 - Math.abs(pin)) * (tight ? 0.35 : 0.5);
  const drift = Math.abs(pin) * (tight ? 0.5 : 0.75);
  const to = place[side];
  const end = pin + Math.sign(pin) * drift;
  return {
    points: [to(HALF, pin), to(straight, pin), to(straight + drift, end), to(Math.max(reach, straight + drift + 40), end)],
    node: reach < (side === "right" ? 2000 : side === "left" ? 1700 : 1400),
  };
}

const SIDES: Side[] = ["left", "right", "top", "bottom"];
const TRACES = Object.fromEntries(SIDES.map((side) => [side, PINS.map((_, i) => trace(side, i))])) as Record<Side, Trace[]>;
const ALL = SIDES.flatMap((side) => TRACES[side]);
const xy = ([x, y]: Point) => `${Math.round(x)} ${Math.round(y)}`;

export const BOARD_TRACES = ALL.map(({ points }) => `M${points.map(xy).join("L")}`).join("");
/** Puntos de soldadura al final de las pistas cortas (trazo redondo de largo cero). */
export const BOARD_NODES = ALL.filter((t) => t.node).map((t) => `M${xy(t.points[3])}h0`).join("");
/** Patitas del chip. */
export const BOARD_PINS = SIDES.flatMap((side) => PINS.map((pin) => `M${xy(place[side](HALF - 6, pin))}L${xy(place[side](HALF + 34, pin))}`)).join("");

/** Chispas: recorren una pista. `in` = hacia el chip (vienen del lado del logo). */
export const SPARKS = (
  [
    ["left", 0, 3.1, 0],
    ["left", 1, 2.4, 1.5],
    ["left", 2, 2.7, 0.8],
    ["left", 5, 2.2, 2.2],
    ["left", 7, 2.5, 0.6],
    ["right", 1, 3.6, 1.4],
    ["right", 3, 3.9, 0.2],
    ["right", 5, 3.3, 2.6],
    ["right", 7, 3.8, 0.9],
  ] as const
).map(([side, pin, seconds, delay]) => {
  const points = [...TRACES[side][pin].points];
  return { points: side === "left" ? points.reverse() : points, seconds, delay, phone: pin === 1 || pin === 5 };
});

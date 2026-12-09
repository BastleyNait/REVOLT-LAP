/**
 * Hero background: the REVOLT bolt, big and soft, behind the featured
 * carousel, with circuit traces running out of it. A static SVG file
 * (public/hero-bg.svg: gradients only, no blur filter or animation), so it
 * costs nothing on modest devices. It used to be inline, which put ~50 KB of
 * path data into every home HTML and its RSC payload. A left-to-right fade
 * keeps the text column clean.
 */
export function HeroBackground() {
  const fade = "linear-gradient(90deg, transparent 0%, rgb(0 0 0 / 0.35) 32%, #000 62%)";
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[#010201]">
      {/* eslint-disable-next-line @next/next/no-img-element -- vector file, nothing to optimize */}
      <img
        src="/hero-bg.svg"
        alt=""
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-right opacity-45 lg:opacity-100"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      />
      {/* extra left-side darkening so the text always reads */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(1,2,1,0.82)_0%,rgba(1,2,1,0.45)_42%,transparent_72%)]" />
    </div>
  );
}

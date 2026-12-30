import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Scene } from "@/components/fx/Scene";
import { PhotoColumns } from "@/components/fx/PhotoColumns";

/** "Sobre nosotros" preview on the home, linking to the full /nosotros page. */
export function AboutTeaser({ photos }: { photos: string[] }) {
  const { promise, about } = siteConfig;

  return (
    <Scene mode="pass" labelledBy="nosotros-title" className="hm-about">
      <div>
        <h2 id="nosotros-title" className="text-[2rem] font-black leading-[1.03] tracking-tight md:text-[3.2rem]">
          Reacondicionadas profesionalmente, <span className="brand-grad">con todo funcional</span>
        </h2>
        <p className="mt-5 leading-relaxed text-on-surface-variant md:text-lg">{about.intro}</p>
        <p className="mt-4 font-semibold leading-relaxed text-on-surface md:text-lg">{promise.body}</p>
        <ol className="hm-process mt-8">
          {about.process.map((step, index) => (
            <li key={step.title}>
              <b aria-hidden>{index + 1}</b>
              <h3 className="font-bold md:text-lg">{step.title}</h3>
              <p className="text-[0.9375rem] leading-relaxed text-on-surface-variant">{step.body}</p>
            </li>
          ))}
        </ol>
        <Link href="/nosotros" className={buttonClasses({ variant: "outline", size: "md", className: "mt-8 min-h-12" })}>
          Conoce más sobre nosotros <Icon name="arrow" />
        </Link>
      </div>
      {photos.length >= 6 ? <PhotoColumns photos={photos} /> : null}
    </Scene>
  );
}

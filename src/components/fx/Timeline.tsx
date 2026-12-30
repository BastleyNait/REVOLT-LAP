import "./timeline.css";
import type { CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils/cn";
import { Scene } from "./Scene";

/** Steps on a line that fills with the scroll. Nodes show the icon, or the number when there is none. */
export function Timeline({
  items,
  className,
}: {
  items: ReadonlyArray<{ title: string; body: string; icon?: string }>;
  className?: string;
}) {
  return (
    <Scene mode="pass" className={cn("tl", className)}>
      <span aria-hidden className="tl__line">
        <span />
      </span>
      <ol>
        {items.map((item, i) => (
          <li key={item.title} className="tl__stage" style={{ "--k": i } as CSSProperties}>
            <span aria-hidden className="tl__node">
              <span>{item.icon ? <Icon name={item.icon} /> : `0${i + 1}`}</span>
            </span>
            <div className="tl__text">
              {item.icon ? <span className="tl__num">Paso {i + 1}</span> : null}
              <h3 className="text-xl font-bold">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-on-surface-variant">{item.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Scene>
  );
}

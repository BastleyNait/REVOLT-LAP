import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils/cn";

export interface TimelineStep {
  title: string;
  body: string;
  icon: string;
  /** Optional small photo shown next to the step (path under /public). */
  photo?: string;
}

/**
 * Numbered steps joined by a thin line: the one pattern the home uses for any
 * sequence (how to buy, how we refurbish), so both read the same way.
 * Vertical by default; `horizontalFrom="lg"` lays it out in a row on desktop.
 */
export function StepTimeline({
  steps,
  className,
  horizontal = false,
  renderPhoto,
}: {
  steps: readonly TimelineStep[];
  className?: string;
  /** Row of columns from lg up (vertical below). */
  horizontal?: boolean;
  renderPhoto?: (step: TimelineStep) => ReactNode;
}) {
  return (
    <ol className={cn("relative", horizontal && "lg:grid lg:grid-cols-4 lg:gap-8", className)}>
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={step.title} className={cn("relative flex gap-4 pb-6 last:pb-0", horizontal && "lg:flex-col lg:gap-3 lg:pb-0")}>
            {/* connector: vertical on phones, horizontal on desktop rows */}
            {!last ? (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[1.0625rem] top-10 bottom-1 w-px bg-gradient-to-b from-primary/50 to-primary/10",
                  horizontal && "lg:left-12 lg:right-[-1rem] lg:top-[1.0625rem] lg:bottom-auto lg:h-px lg:w-auto lg:bg-gradient-to-r",
                )}
              />
            ) : null}
            <span className="relative z-[1] grid h-[2.125rem] w-[2.125rem] shrink-0 place-items-center rounded-full border border-primary/45 bg-[#06110d] text-primary">
              <Icon name={step.icon} className="text-base" />
            </span>
            <div className="min-w-0 flex-1 pt-1 lg:pt-0">
              <p className="font-display text-xs font-bold tabular-nums text-primary/80">Paso {index + 1}</p>
              <h3 className="mt-0.5 text-lg font-bold leading-snug">{step.title}</h3>
              <p className="mt-1 text-[0.9375rem] leading-relaxed text-on-surface-variant">{step.body}</p>
            </div>
            {renderPhoto && step.photo ? renderPhoto(step) : null}
          </li>
        );
      })}
    </ol>
  );
}

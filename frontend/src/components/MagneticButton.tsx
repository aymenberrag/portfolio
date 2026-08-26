import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";
import { cn } from "@/lib/cn";

type Variant = "solid" | "outline";

type CommonProps = {
  children: ReactNode;
  variant?: Variant;
  className?: string;
};

const base =
  "inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-sm tracking-tight transition-colors duration-200 will-change-transform";
const variants: Record<Variant, string> = {
  solid: "bg-signal text-bg hover:bg-signal-dim",
  outline:
    "border border-border-strong text-ink hover:border-signal hover:text-signal",
};

export function MagneticButton({
  children,
  variant = "solid",
  className,
  href,
  ...props
}: CommonProps &
  (
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  )) {
  const { ref, onMouseMove, onMouseLeave } = useMagnetic<HTMLAnchorElement & HTMLButtonElement>();
  const classes = cn(base, variants[variant], className);

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className={classes}
        {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={classes}
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}

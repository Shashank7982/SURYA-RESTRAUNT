import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Keep server-rendered content visible even when JavaScript is delayed or
  // unavailable. The restaurant site must never look blank while hydration is
  // still starting; the observer can still preserve the final revealed state.
  const [shown, setShown] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -10% 0px" },
    );

    // SSR content starts visible so the page paints immediately. Only sections
    // that are genuinely below the first viewport begin hidden for a reveal;
    // hiding every section after hydration caused a visible flash and made
    // navigation feel slow.
    const observeFrame = window.requestAnimationFrame(() => {
      const isBelowFold = el.getBoundingClientRect().top > window.innerHeight * 0.9;
      if (isBelowFold) setShown(false);
      io.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(observeFrame);
      io.disconnect();
    };
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cn("reveal", shown && "reveal-in", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

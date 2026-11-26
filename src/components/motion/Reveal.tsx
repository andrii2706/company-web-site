import type { ReactNode } from "react";
import { useReveal } from "../../hooks/useReveal";

/**
 * Блок, що з'являється під час прокрутки (анімація №7).
 * stagger — дочірні елементи з'являються по черзі.
 */
export function Reveal({ children, className = "", stagger = false }: { children: ReactNode; className?: string; stagger?: boolean }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal${stagger ? " reveal-stagger" : ""} ${className}`.trim()}>
      {children}
    </div>
  );
}

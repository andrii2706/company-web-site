import { useEffect, useRef, useState } from "react";

/**
 * Число, що «набігає» від нуля, коли з'являється на екрані (анімація №10).
 * Працює з будь-яким значенням з WordPress: "5+", "24 год", "99.9%".
 * Якщо в значенні немає числа — просто показує його як є.
 */
export function CountUp({ value, duration = 1600 }: { value: string; duration?: number }) {
  const match = value.match(/^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/);
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !match) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, prefix, num, suffix] = match;
    const target = parseFloat(num.replace(",", "."));
    const decimals = (num.split(/[.,]/)[1] ?? "").length;
    let raf = 0;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const x = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - x, 3);
          setShown(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
          if (x < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // перезапуск лише коли змінилось саме значення (наприклад, прийшли дані з WP або змінилась мова)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums" aria-label={value}>
      {match ? shown : value}
    </span>
  );
}

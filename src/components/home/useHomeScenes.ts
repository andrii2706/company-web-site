import { useLayoutEffect, type RefObject } from "react";
import { gsap, prefersReducedMotion, refreshScrollScenes } from "../motion/gsap";

/**
 * Сцени головної сторінки, керовані прокруткою (за моком «PAV IT — студія розробки»):
 *  - [data-rv]        заголовки й абзаци проявляються з розмиття;
 *  - [data-exp-pin]   «Експертиза» закріплюється, рядки [data-exp-row] підсвічуються по черзі (лише десктоп);
 *  - [data-step-fill] золота лінія процесу доростає до кожного кроку [data-step].
 *
 * rowsCount — кількість рядків експертизи: коли з WordPress приходить інший список, сцени перебудовуються.
 */
export function useHomeScenes(rootRef: RefObject<HTMLElement | null>, rowsCount: number) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-rv]").forEach((el) =>
        gsap.from(el, {
          opacity: 0,
          y: 24,
          filter: "blur(8px)",
          duration: 1.1,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        }),
      );

      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) =>
        gsap.fromTo(
          step.querySelector("[data-step-fill]"),
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: step, start: "top 75%", end: "bottom 60%", scrub: true } },
        ),
      );
    }, root);

    const mm = gsap.matchMedia(root);
    mm.add("(min-width: 781px)", () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-exp-row]");
      if (!rows.length) return;
      gsap.set(rows, { opacity: 0.22 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "[data-exp-pin]", start: "top top", end: "+=1400", scrub: 0.4, pin: true },
      });
      rows.forEach((row, i) => {
        tl.to(row, { opacity: 1, duration: 1 }, i * 1.1);
        tl.to(row.querySelector("h3"), { x: 10, duration: 1 }, i * 1.1);
      });
      tl.to({}, { duration: 0.6 });
    });

    refreshScrollScenes();
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [rootRef, rowsCount]);
}

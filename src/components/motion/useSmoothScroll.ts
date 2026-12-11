import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import Lenis from "lenis";
import { gsap, prefersReducedMotion, ScrollTrigger } from "./gsap";

function scrollToHash(hash: string, lenis: Lenis | null, immediate = false) {
  if (hash.length < 2) return;
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return;
  // Відступ під sticky-шапку задає scroll-padding-top в index.css — його враховують і Lenis, і браузер.
  if (lenis) lenis.scrollTo(target, { immediate });
  else target.scrollIntoView();
}

/**
 * Плавна прокрутка (Lenis), синхронізована з ScrollTrigger, як у погодженому моку.
 * - Якірні посилання "#..." на сторінці прокручуються плавно (відступ під шапку — scroll-padding-top).
 * - Перехід на цю сторінку з хешем (напр. /#work із футера) прокручує до секції.
 * - Коли висота сторінки змінюється (прийшли тексти з WordPress), позиції сцен перераховуються.
 * - «Зменшити рух» у системі вимикає Lenis: лишається звичайна прокрутка браузера.
 */
export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const { hash, key } = useLocation();

  useEffect(() => {
    const lenis = prefersReducedMotion() ? null : new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    const tick = (time: number) => lenis?.raf(time * 1000);

    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const href = link?.getAttribute("href");
      if (!href || href.length < 2 || !document.getElementById(decodeURIComponent(href.slice(1)))) return;
      e.preventDefault();
      history.replaceState(history.state, "", href);
      scrollToHash(href, lenis);
    };
    document.addEventListener("click", onClick);

    let refreshTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    resizeObserver.observe(document.body);

    return () => {
      document.removeEventListener("click", onClick);
      resizeObserver.disconnect();
      window.clearTimeout(refreshTimer);
      lenisRef.current = null;
      if (lenis) {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      }
    };
  }, []);

  // Перехід з іншої сторінки (/#work) — одразу до секції, без довгої анімації крізь закріплені сцени.
  // Чекаємо, поки ScrollTrigger перерахує відступи (refresh), інакше позиція секції ще зміниться.
  useEffect(() => {
    if (!hash) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      ScrollTrigger.removeEventListener("refresh", go);
      scrollToHash(hash, lenisRef.current, true);
    };
    ScrollTrigger.addEventListener("refresh", go);
    const fallback = window.setTimeout(go, 600);
    return () => {
      done = true;
      ScrollTrigger.removeEventListener("refresh", go);
      window.clearTimeout(fallback);
    };
  }, [hash, key]);
}

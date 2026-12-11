import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Єдине місце, де підключається GSAP + ScrollTrigger.
 * Плагін реєструється лише в браузері: під час prerender (Node) модуль
 * імпортується, але жодна анімація не запускається.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // На телефонах адресний рядок змінює висоту вікна під час прокрутки — без цього закріплені сцени смикаються.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Після створення закріплених (pin) сцен перераховуємо позиції всіх тригерів у порядку сторінки. */
export function refreshScrollScenes() {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };

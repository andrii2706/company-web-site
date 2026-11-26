import type { MouseEvent } from "react";

/**
 * Світлова пляма, що йде за курсором по картці (анімація №8).
 * Картці потрібен клас "pav-spot"; функція лише оновлює CSS-змінні координат.
 */
export function spotlight(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

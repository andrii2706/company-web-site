import { useLayoutEffect, useRef } from "react";
import { createFilm, type Film } from "../motion/film";
import { gsap, prefersReducedMotion, refreshScrollScenes } from "../motion/gsap";

interface CinematicHeroProps {
  badge: string;
  title: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  secondaryHref: string;
  scrollHint: string;
}

/** Довжина прокрутки (px), за яку «камера» від'їжджає від знака й з'являються тексти. */
const PIN_DISTANCE = 2200;

/**
 * Перший екран як кінокадр (мок «PAV IT — студія розробки»): екран закріплюється,
 * прокрутка веде камеру на <canvas>, потім по черзі з розмиття з'являються бейдж,
 * заголовок по словах, підзаголовок і кнопки. Знизу золота смуга показує прогрес.
 *
 * Тексти завжди лишаються в HTML (prerender, скрінрідери, пошукові роботи) —
 * ховає їх лише GSAP у браузері. При «зменшити рух» усе видно одразу, без закріплення.
 */
export function CinematicHero({ badge, title, subtitle, ctaPrimary, ctaSecondary, secondaryHref, scrollHint }: CinematicHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const filmRef = useRef<Film | null>(null);
  const words = title.trim().split(/\s+/);

  // Плівка створюється раніше за таймлайн (порядок layout-ефектів), щоб перший onUpdate її вже застав.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const film = createFilm(canvas, { animate: !prefersReducedMotion() });
    filmRef.current = film;
    return () => {
      film.destroy();
      filmRef.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const progress = { value: 0 };
      gsap.set("[data-film-fade]", { opacity: 0, y: 24 });
      gsap.set("[data-film-word]", { opacity: 0, y: 18, filter: "blur(10px)" });

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: `+=${PIN_DISTANCE}`, scrub: 0.5, pin: true },
        })
        .to(progress, { value: 1, duration: 10, onUpdate: () => filmRef.current?.setProgress(progress.value) }, 0)
        .to("[data-film-bar]", { scaleX: 1, duration: 10 }, 0)
        .to("[data-film-hint]", { opacity: 0, duration: 1 }, 1)
        .to("[data-film-badge]", { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, 2.4)
        .to("[data-film-word]", { opacity: 1, y: 0, filter: "blur(0px)", stagger: 0.32, duration: 1.1, ease: "power2.out" }, 2.8)
        .to("[data-film-lead]", { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, 6.4)
        .to("[data-film-cta]", { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, 7.2);
    }, section);

    refreshScrollScenes();
    return () => ctx.revert();
  }, [title]);

  return (
    // Обгортка потрібна, щоб pin-spacer GSAP жив усередині вузла, яким керує React.
    <div className="pav-film-wrap">
      <section ref={sectionRef} className="pav-film" id="top">
        <canvas ref={canvasRef} className="pav-film-canvas" aria-hidden="true" />
        <div className="pav-film-content max-w-[1180px] mx-auto px-6 md:px-10">
          <div className="pav-eyebrow mb-7" data-film-fade data-film-badge>
            <span className="dot"></span>
            {badge}
          </div>
          <h1 className="font-display font-light leading-[1.12] tracking-[-0.5px] text-base-content text-[clamp(2.4rem,4.9vw,4.4rem)] max-w-[11.5em]">
            {words.map((word, i) => (
              <span key={`${i}-${word}`}>
                <span data-film-word className={`inline-block${i === words.length - 1 ? " text-primary" : ""}`}>
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p className="max-w-[34em] mt-7 text-base-content/70 text-[17px] leading-[1.65]" data-film-fade data-film-lead>
            {subtitle}
          </p>
          <div className="flex flex-wrap gap-4 mt-9" data-film-fade data-film-cta>
            <a className="pav-btn pav-btn-primary pav-btn-shine" href="#contact">
              {ctaPrimary} <span className="pav-btn-arrow">→</span>
            </a>
            <a className="pav-btn pav-btn-ghost" href={secondaryHref}>
              {ctaSecondary}
            </a>
          </div>
        </div>
        <span className="pav-film-hint" data-film-hint>
          {scrollHint}
        </span>
        <span className="pav-film-bar" data-film-bar aria-hidden="true" />
      </section>
    </div>
  );
}

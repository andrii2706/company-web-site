/**
 * Нескінченна стрічка технологій (анімація №9). Пауза при наведенні.
 * Друга копія списку потрібна лише для безшовного циклу — її приховано від скрінрідерів.
 */
const TECH = ["Angular", "React", "Next.js", "Vue.js", "TypeScript", "Node.js", "NestJS", "WordPress", "Strapi", "Tailwind CSS", "Salesforce", "HubSpot"];

export function TechMarquee({ label }: { label: string }) {
  const row = (hidden: boolean) => (
    <ul className="pav-marquee-row" aria-hidden={hidden || undefined}>
      {TECH.map((t) => (
        <li key={t}>
          {t}
          <span className="pav-marquee-sep" aria-hidden="true">◆</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="pav-marquee relative z-[2]" aria-label={label}>
      <div className="pav-marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}

/**
 * Великий знак PAV IT у hero (анімація №3): коло малюється, промені виростають
 * з центру, вузли з'являються по черзі, далі шестикутник повільно обертається,
 * по колу біжить точка, центр «дихає». Геометрія точно як у логотипі.
 */
const C = 200;
const R = 103;
const NODES = [-90, -30, 30, 90, 150, 210].map((a) => ({
  x: +(C + R * Math.cos((a * Math.PI) / 180)).toFixed(2),
  y: +(C + R * Math.sin((a * Math.PI) / 180)).toFixed(2),
}));

export function BrandMarkHero() {
  const hex = NODES.map((n) => `${n.x},${n.y}`).join(" ");
  return (
    <div
      className="relative flex items-center justify-center h-[260px] md:h-[460px] order-first md:order-none opacity-60 md:opacity-100"
      aria-hidden="true"
    >
      <div className="pav-mark-float w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 400 400" className="h-full w-auto max-w-full">
          <circle className="pav-mark-ring" cx={C} cy={C} r="167" fill="none" stroke="#c5a059" strokeOpacity=".7" strokeWidth="1.4" />
          <g className="pav-mark-orbit">
            <circle cx={C} cy="33" r="3.5" fill="#e0bd7a" />
          </g>
          <g className="pav-mark-spin">
            <polygon className="pav-mark-edge" points={hex} fill="none" stroke="#c5a059" strokeOpacity=".4" strokeWidth="1.4" strokeLinejoin="round" />
            {NODES.map((n, i) => (
              <line
                key={`s${i}`}
                className="pav-mark-spoke"
                style={{ animationDelay: `${0.6 + i * 0.1}s` }}
                x1={C}
                y1={C}
                x2={n.x}
                y2={n.y}
                stroke="#c5a059"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            ))}
            {NODES.map((n, i) => (
              <circle
                key={`n${i}`}
                className="pav-mark-node"
                style={{ animationDelay: `${1.1 + i * 0.1}s` }}
                cx={n.x}
                cy={n.y}
                r="8"
                fill="#c5a059"
              />
            ))}
          </g>
          <circle className="pav-mark-halo" cx={C} cy={C} r="12" fill="none" stroke="#e0bd7a" strokeWidth="1.5" />
          <circle className="pav-mark-core" cx={C} cy={C} r="12" fill="#e0bd7a" />
        </svg>
      </div>
    </div>
  );
}

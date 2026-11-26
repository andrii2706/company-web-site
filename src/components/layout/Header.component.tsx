import { Link, NavLink } from "react-router";
import { useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";

function PavItLogo({ className = "h-11 w-auto" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 230 56"
      className={className}
      role="img"
      aria-label="PAV IT (ПАВ ІТ) — IT Solutions & Technology"
    >
      <defs>
        <style>{`
          .brown-text { fill: #f0ead9; font-family: 'Montserrat', 'Segoe UI', sans-serif; }
          .gold-text { fill: #c5a059; font-family: 'Montserrat', 'Segoe UI', sans-serif; }
          .brand-title { font-size: 25px; font-weight: 500; letter-spacing: 1px; }
          .brand-subtitle { font-size: 5.2px; font-weight: 600; letter-spacing: 1.5px; }
          .line-separator { stroke: #c5a059; stroke-width: 1.6; stroke-linecap: round; }
        `}</style>
      </defs>

      {/* Знак: мережа з вузлів */}
      <g>
        <circle cx="28.00" cy="28.00" r="23.41" fill="none" stroke="#c5a059" strokeOpacity=".7" strokeWidth="0.43"/><g className="pav-logo-hex"><polygon points="28.00,13.55 40.51,20.78 40.51,35.22 28.00,42.45 15.49,35.22 15.49,20.78" fill="none" stroke="#c5a059" strokeOpacity=".4" strokeWidth="0.43" strokeLinejoin="round"/><line x1="28.00" y1="28.00" x2="28.00" y2="13.55" stroke="#c5a059" strokeWidth="0.86" strokeLinecap="round"/><line x1="28.00" y1="28.00" x2="40.51" y2="20.78" stroke="#c5a059" strokeWidth="0.86" strokeLinecap="round"/><line x1="28.00" y1="28.00" x2="40.51" y2="35.22" stroke="#c5a059" strokeWidth="0.86" strokeLinecap="round"/><line x1="28.00" y1="28.00" x2="28.00" y2="42.45" stroke="#c5a059" strokeWidth="0.86" strokeLinecap="round"/><line x1="28.00" y1="28.00" x2="15.49" y2="35.22" stroke="#c5a059" strokeWidth="0.86" strokeLinecap="round"/><line x1="28.00" y1="28.00" x2="15.49" y2="20.78" stroke="#c5a059" strokeWidth="0.86" strokeLinecap="round"/><circle cx="28.00" cy="13.55" r="1.46" fill="#c5a059"/><circle cx="40.51" cy="20.78" r="1.46" fill="#c5a059"/><circle cx="40.51" cy="35.22" r="1.46" fill="#c5a059"/><circle cx="28.00" cy="42.45" r="1.46" fill="#c5a059"/><circle cx="15.49" cy="35.22" r="1.46" fill="#c5a059"/><circle cx="15.49" cy="20.78" r="1.46" fill="#c5a059"/></g><circle cx="28.00" cy="28.00" r="2.11" fill="#e0bd7a"/>
      </g>

      {/* Напис */}
      <g transform="translate(64, 31)">
        <text x="0" y="0" className="brown-text brand-title">PAV</text>
        <line x1="62" y1="-18" x2="62" y2="5" className="line-separator" />
        <text x="70" y="0" className="gold-text brand-title">IT</text>
        <text x="0" y="14" className="gold-text brand-subtitle">
          IT SOLUTIONS &amp; TECHNOLOGY
        </text>
      </g>
    </svg>
  );
}

/** Перемикач UA / EN — веде на ту саму сторінку іншою мовою. */
function LanguageSwitch() {
  const { lang, t, otherLangPath } = useLanguage();
  return (
    <Link
      to={otherLangPath}
      className="pav-btn pav-btn-ghost pav-btn-sm"
      aria-label={lang === "uk" ? "Switch to English" : "Перемкнути на українську"}
    >
      {lang === "uk" ? t.langSwitch.en : t.langSwitch.uk}
    </Link>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t, localizePath } = useLanguage();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `pav-nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="sticky top-0 z-50 bg-base-100/90 backdrop-blur border-b border-primary/15">
      <div className="max-w-[1180px] mx-auto px-6 py-4 flex items-center justify-between">
        <Link to={localizePath("/")} className="pav-logo flex items-center" aria-label="PAV IT">
          <PavItLogo className="h-11 md:h-12 w-auto" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm">
          <NavLink to={localizePath("/")} end className={navLinkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to={localizePath("/about-us")} className={navLinkClass}>
            {t.nav.about}
          </NavLink>
          <NavLink to={localizePath("/services")} className={navLinkClass}>
            {t.nav.services}
          </NavLink>
          <NavLink to={localizePath("/contact-us")} className={navLinkClass}>
            {t.nav.contact}
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitch />
          <Link to={localizePath("/contact-us")} className="pav-btn pav-btn-primary pav-btn-sm">
            {t.header.tryFree}
          </Link>
        </div>

        <button
          onClick={() => setMenuOpen((open) => !open)}
          className="md:hidden p-2 text-base-content"
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          <span className={`pav-burger ${menuOpen ? "is-open" : ""}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>

      <div className={`pav-mobile-panel md:hidden ${menuOpen ? "is-open" : ""}`}>
        <div>
          <div className="border-t border-primary/15 px-6 py-4 space-y-3">
            <div className="pav-mobile-item">
              <NavLink to={localizePath("/")} end className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <span className="block">{t.nav.home}</span>
              </NavLink>
            </div>
            <div className="pav-mobile-item">
              <NavLink to={localizePath("/about-us")} className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <span className="block">{t.nav.about}</span>
              </NavLink>
            </div>
            <div className="pav-mobile-item">
              <NavLink to={localizePath("/services")} className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <span className="block">{t.nav.services}</span>
              </NavLink>
            </div>
            <div className="pav-mobile-item">
              <NavLink to={localizePath("/contact-us")} className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <span className="block">{t.nav.contact}</span>
              </NavLink>
            </div>
            <div className="pav-mobile-item pt-2">
              <LanguageSwitch />
            </div>
            <div className="pav-mobile-item">
              <Link
                to={localizePath("/contact-us")}
                onClick={() => setMenuOpen(false)}
                className="pav-btn pav-btn-primary w-full mt-3"
              >
                {t.header.tryFree}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

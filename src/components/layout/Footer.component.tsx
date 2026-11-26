import { Link } from "react-router";
import { useWpData } from "../../hooks/useWpData";
import { useLanguage } from "../../i18n/LanguageContext";
import { getSiteSettings, type WpSiteSettings } from "../../service/wp";

const FALLBACK_SETTINGS: Record<"uk" | "en", WpSiteSettings> = {
  uk: {
    site_name: "PAV IT",
    footer_tagline: "Сайти, веб-застосунки та автоматизація для бізнесу. Львів, Україна.",
    footer_copyright: "© 2026 PAV IT (ПАВ ІТ). Усі права захищено.",
    contact_email: "hello@pavit.dev",
    contact_office_city: "Львів, Україна",
  },
  en: {
    site_name: "PAV IT",
    footer_tagline: "Websites, web apps and automation for business. Lviv, Ukraine.",
    footer_copyright: "© 2026 PAV IT. All rights reserved.",
    contact_email: "hello@pavit.dev",
    contact_office_city: "Lviv, Ukraine",
  },
};

export function Footer() {
  const { lang, t, localizePath } = useLanguage();
  const { data: settings } = useWpData(() => getSiteSettings(lang), FALLBACK_SETTINGS[lang]);

  return (
    <footer className="border-t border-primary/15">
      <div className="max-w-[1180px] mx-auto px-6 py-12 grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <svg viewBox="0 0 100 100" className="w-8 h-8 shrink-0" aria-hidden="true">
              <circle cx="50.00" cy="50.00" r="41.80" fill="none" stroke="#c5a059" strokeOpacity=".7" strokeWidth="1.12"/><polygon points="50.00,24.20 72.34,37.10 72.34,62.90 50.00,75.80 27.66,62.90 27.66,37.10" fill="none" stroke="#c5a059" strokeOpacity=".4" strokeWidth="1.12" strokeLinejoin="round"/><line x1="50.00" y1="50.00" x2="50.00" y2="24.20" stroke="#c5a059" strokeWidth="2.24" strokeLinecap="round"/><line x1="50.00" y1="50.00" x2="72.34" y2="37.10" stroke="#c5a059" strokeWidth="2.24" strokeLinecap="round"/><line x1="50.00" y1="50.00" x2="72.34" y2="62.90" stroke="#c5a059" strokeWidth="2.24" strokeLinecap="round"/><line x1="50.00" y1="50.00" x2="50.00" y2="75.80" stroke="#c5a059" strokeWidth="2.24" strokeLinecap="round"/><line x1="50.00" y1="50.00" x2="27.66" y2="62.90" stroke="#c5a059" strokeWidth="2.24" strokeLinecap="round"/><line x1="50.00" y1="50.00" x2="27.66" y2="37.10" stroke="#c5a059" strokeWidth="2.24" strokeLinecap="round"/><circle cx="50.00" cy="24.20" r="3.20" fill="#c5a059"/><circle cx="72.34" cy="37.10" r="3.20" fill="#c5a059"/><circle cx="72.34" cy="62.90" r="3.20" fill="#c5a059"/><circle cx="50.00" cy="75.80" r="3.20" fill="#c5a059"/><circle cx="27.66" cy="62.90" r="3.20" fill="#c5a059"/><circle cx="27.66" cy="37.10" r="3.20" fill="#c5a059"/><circle cx="50.00" cy="50.00" r="4.64" fill="#e0bd7a"/>
            </svg>
            <span className="font-display font-semibold text-base-content">{settings.site_name}</span>
          </div>
          <p className="text-sm text-muted max-w-xs">{settings.footer_tagline}</p>
        </div>

        <div>
          <p className="font-medium text-sm mb-3 text-base-content">{t.footer.product}</p>
          <div className="space-y-2 text-sm text-base-content/70">
            <Link to={localizePath("/services")} className="block hover:text-primary transition-colors">
              {t.footer.features}
            </Link>
            <Link to={localizePath("/services")} className="block hover:text-primary transition-colors">
              {t.footer.pricing}
            </Link>
            <Link to={localizePath("/services")} className="block hover:text-primary transition-colors">
              {t.footer.demo}
            </Link>
          </div>
        </div>

        <div>
          <p className="font-medium text-sm mb-3 text-base-content">{t.footer.company}</p>
          <div className="space-y-2 text-sm text-base-content/70">
            <Link to={localizePath("/about-us")} className="block hover:text-primary transition-colors">
              {t.footer.aboutUs}
            </Link>
            <Link to={localizePath("/contact-us")} className="block hover:text-primary transition-colors">
              {t.footer.contacts}
            </Link>
          </div>
        </div>

        <div>
          <p className="font-medium text-sm mb-3 text-base-content">{t.footer.contacts}</p>
          <div className="space-y-2 text-sm text-base-content/70">
            <p>{settings.contact_email}</p>
            <p>{settings.contact_office_city}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-primary/15">
        <div className="max-w-[1180px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>{settings.footer_copyright}</span>
        </div>
      </div>
    </footer>
  );
}

import { useLanguage } from "../../i18n/LanguageContext";
import { useReveal } from "../../hooks/useReveal";
import { useWpData } from "../../hooks/useWpData";
import {
  getFeatureCards,
  getSiteSettings,
  getStats,
  type WpFeatureCard,
  type WpSiteSettings,
  type WpStat,
} from "../../service/wp";

/**
 * Домашня сторінка — верстка й стилі перенесені 1:1 з референсного
 * сайту-візитки (pav-it-portfolio.html), але контент — реальний контент
 * компанії PAV IT, підключений до WordPress (той самий бекенд/патерн
 * fallback-даних, що й на сторінках Dashboard/About Us/Services):
 *
 *  - Hero              → pav-settings (hero_*)
 *  - About / credentials → pav-settings (about_*) + pav-stat
 *  - Stack              → pav-feature (page="services", featuresList)
 *  - Expertise          → pav-feature (page="dashboard", title+description)
 *  - Work               → кроки впровадження (steps_*, ті самі тексти,
 *                          що й на Dashboard — окремого типу запису
 *                          "досвід роботи" в цьому WP немає, бо це не
 *                          особисте портфоліо, а сайт компанії)
 *  - Contact             → pav-settings (contact_*)
 */

// ---------- Резервний контент (використовується, якщо WordPress тимчасово недоступний) ----------
// Ті самі значення, що вже задані як fallback на Dashboard / About Us / Contact Us.

const FALLBACK_SETTINGS: Record<"uk" | "en", WpSiteSettings> = {
  uk: {
    hero_badge: "Приймаємо нові проєкти",
    hero_title:
      "Розробляємо сайти й веб-застосунки, які працюють на ваш бізнес",
    hero_subtitle:
      "PAV IT (ПАВ ІТ) — команда веб-розробки зі Львова. Створення сайтів, MVP і внутрішніх веб-застосунків на Angular, React, Next.js і Vue.js: від оцінки й дизайну до запуску та підтримки.",
    hero_cta_primary: "Обговорити проєкт",
    hero_cta_secondary: "Наші послуги",
    about_title: "Досвід enterprise-проєктів для бізнесу будь-якого розміру",
    about_intro:
      "За нами 5+ років комерційної розробки: платформи пошуку й контенту, системи обліку робочого часу, клієнтські платформи з мікросервісною архітектурою, корпоративні сайти на WordPress і HubSpot. Ми не лише закриваємо задачі: продумуємо архітектуру, чесно оцінюємо терміни й документуємо рішення, щоб продукт легко розвивався після запуску.",
    steps_title: "Як ми працюємо: три кроки до запуску",
    steps_subtitle:
      "Прозорий процес без сюрпризів: ви знаєте, що ми робимо, скільки це триває і скільки коштує.",
    contact_title: "Розкажіть про ваш проєкт",
    contact_subtitle:
      "Опишіть задачу в кількох реченнях: протягом одного робочого дня повернемось з уточнювальними питаннями або першою оцінкою.",
    contact_email: "hello@pavit.dev",
    contact_social_linkedin: "#",
    contact_social_github: "#",
  },
  en: {
    hero_badge: "Open for new projects",
    hero_title: "Websites and web apps that work for your business",
    hero_subtitle:
      "PAV IT is a web development team from Lviv, Ukraine. We build websites, MVPs and internal web apps with Angular, React, Next.js and Vue.js, from estimate and design to launch and support.",
    hero_cta_primary: "Discuss your project",
    hero_cta_secondary: "Our services",
    about_title: "Enterprise experience for businesses of any size",
    about_intro:
      "We bring 5+ years of commercial development: search and content platforms, time-tracking systems, client platforms with a microservice architecture, corporate websites on WordPress and HubSpot. We don't just close tickets: we think through the architecture, give honest estimates and document our decisions, so the product is easy to grow after launch.",
    steps_title: "How we work: three steps to launch",
    steps_subtitle:
      "A transparent process with no surprises: you know what we're doing, how long it takes and what it costs.",
    contact_title: "Tell us about your project",
    contact_subtitle:
      "Describe your task in a few sentences: within one business day we'll come back with questions or a first estimate.",
    contact_email: "hello@pavit.dev",
    contact_social_linkedin: "#",
    contact_social_github: "#",
  },
};

const FALLBACK_STATS: Record<"uk" | "en", WpStat[]> = {
  uk: [
    {
      id: 1,
      value: "5+",
      label: "років комерційної розробки",
    },
    {
      id: 2,
      value: "7+",
      label: "комерційних проєктів у портфоліо",
    },
    {
      id: 3,
      value: "4",
      label: "фреймворки: Angular, React, Next.js, Vue",
    },
    {
      id: 4,
      value: "24 год",
      label: "на відповідь на запит",
    },
  ],
  en: [
    {
      id: 1,
      value: "5+",
      label: "years of commercial development",
    },
    {
      id: 2,
      value: "7+",
      label: "commercial projects in our portfolio",
    },
    {
      id: 3,
      value: "4",
      label: "frameworks: Angular, React, Next.js, Vue",
    },
    {
      id: 4,
      value: "24 h",
      label: "to reply to your request",
    },
  ],
};

const FALLBACK_EXPERTISE: Record<"uk" | "en", WpFeatureCard[]> = {
  uk: [
    {
      id: 1,
      title: "Сайти та лендінги",
      description:
        "Корпоративні сайти, лендінги й промосторінки на Next.js, React або WordPress: швидкі, адаптивні, з SEO-базою і зручною адмінкою для контенту.",
      icon: "grid",
      page: "dashboard",
      featuresList: [],
    },
    {
      id: 2,
      title: "Веб-застосунки та MVP",
      description:
        "Кабінети, портали та SaaS-продукти на Angular, React і Node.js: від першої версії для перевірки ідеї до стабільного продукту.",
      icon: "cube",
      page: "dashboard",
      featuresList: [],
    },
    {
      id: 3,
      title: "Автоматизація та інтеграції",
      description:
        "Внутрішні системи замість Excel і ручної роботи: інтеграції з CRM, імпорт з 1С/BAS і Google Sheets, звітність, AI у бізнес-процесах.",
      icon: "chart",
      page: "dashboard",
      featuresList: [],
    },
  ],
  en: [
    {
      id: 1,
      title: "Websites and landing pages",
      description:
        "Corporate websites, landing pages and promo pages on Next.js, React or WordPress: fast, responsive, SEO-ready, with an easy admin panel for content.",
      icon: "grid",
      page: "dashboard",
      featuresList: [],
    },
    {
      id: 2,
      title: "Web apps and MVPs",
      description:
        "Client portals, dashboards and SaaS products on Angular, React and Node.js: from a first version that tests the idea to a stable product.",
      icon: "cube",
      page: "dashboard",
      featuresList: [],
    },
    {
      id: 3,
      title: "Automation and integrations",
      description:
        "Internal systems that replace spreadsheets and manual work: CRM integrations, imports from 1C/BAS and Google Sheets, reporting, AI in business processes.",
      icon: "chart",
      page: "dashboard",
      featuresList: [],
    },
  ],
};

const FALLBACK_STACK: Record<"uk" | "en", WpFeatureCard[]> = {
  uk: [
    {
      id: 1,
      title: "Сайти та лендінги",
      description:
        "Корпоративні сайти, лендінги й міграція старих сайтів на сучасний стек. Даємо адмінку, в якій ваша команда сама оновлює тексти.",
      icon: "grid",
      page: "services",
      featuresList: [
        "Next.js, React, WordPress, Strapi",
        "Адаптивний дизайн і SEO-база",
        "Адмінка для контенту без програміста",
      ],
    },
    {
      id: 2,
      title: "Веб-застосунки та MVP",
      description:
        "Кабінети клієнтів, портали та SaaS-продукти. Починаємо з MVP, щоб швидко перевірити ідею, і розвиваємо продукт далі.",
      icon: "cube",
      page: "services",
      featuresList: [
        "Angular, React, Vue.js, Next.js",
        "Node.js, NestJS, REST API",
        "Ролі, доступи, двофакторний вхід",
      ],
    },
    {
      id: 3,
      title: "Автоматизація та інтеграції",
      description:
        "Замінюємо Excel і ручне перенесення даних веб-системами: зв'язуємо CRM, облік і таблиці, налаштовуємо звіти й вбудовуємо AI у рутинні процеси.",
      icon: "chart",
      page: "services",
      featuresList: [
        "Інтеграції з Salesforce і HubSpot",
        "Імпорт з 1С/BAS, Google Sheets, Apps Script",
        "AI-автоматизація рутинних задач",
      ],
    },
    {
      id: 4,
      title: "Підтримка та розвиток",
      description:
        "Беремо на підтримку існуючі проєкти: аудит коду, виправлення, новий функціонал і технічна документація для майбутніх розробників.",
      icon: "shield",
      page: "services",
      featuresList: [
        "Аудит і доробка чужого коду",
        "Міграції на сучасний стек",
        "Погодинна оплата зі звітом про роботу",
      ],
    },
  ],
  en: [
    {
      id: 1,
      title: "Websites and landing pages",
      description:
        "Corporate websites, landing pages and migration of old sites to a modern stack. You get an admin panel where your team updates content without a developer.",
      icon: "grid",
      page: "services",
      featuresList: [
        "Next.js, React, WordPress, Strapi",
        "Responsive design and SEO basics",
        "Content admin without a developer",
      ],
    },
    {
      id: 2,
      title: "Web apps and MVPs",
      description:
        "Client portals, dashboards and SaaS products. We start with an MVP to test the idea fast, then grow the product.",
      icon: "cube",
      page: "services",
      featuresList: [
        "Angular, React, Vue.js, Next.js",
        "Node.js, NestJS, REST API",
        "Roles, permissions, two-factor login",
      ],
    },
    {
      id: 3,
      title: "Automation and integrations",
      description:
        "We replace spreadsheets and manual data entry with web systems: we connect CRM, accounting and spreadsheets, set up reports and add AI to routine processes.",
      icon: "chart",
      page: "services",
      featuresList: [
        "Salesforce and HubSpot integrations",
        "Imports from 1C/BAS, Google Sheets, Apps Script",
        "AI automation of routine tasks",
      ],
    },
    {
      id: 4,
      title: "Support and development",
      description:
        "We take over existing projects: code audit, fixes, new features and technical documentation for future developers.",
      icon: "shield",
      page: "services",
      featuresList: [
        "Audit and extension of existing code",
        "Migrations to a modern stack",
        "Hourly billing with a work report",
      ],
    },
  ],
};

const LABELS = {
  uk: {
    aboutLabel: "Про нас",
    stackLabel: "Можливості",
    stackTitle: "Все, що потрібно для запуску продукту.",
    expertiseLabel: "Експертиза",
    expertiseTitle: "Де ми додаємо найбільше цінності.",
    workLabel: "Процес",
    contactLabel: "Контакти",
    emailCta: "Написати нам",
    heroCtaGhostAnchor: "#stack",
  },
  en: {
    aboutLabel: "About",
    stackLabel: "Capabilities",
    stackTitle: "Everything you need to ship.",
    expertiseLabel: "Expertise",
    expertiseTitle: "Where we add the most value.",
    workLabel: "Process",
    contactLabel: "Contact",
    emailCta: "Email us",
    heroCtaGhostAnchor: "#stack",
  },
};

function HeroVisual() {
  return (
    <div
      className="relative h-[260px] md:h-[460px] order-first md:order-none opacity-50 md:opacity-100"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 480 460"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <g stroke="#c5a059" strokeWidth="1" opacity="0.35">
          <line x1="60" y1="80" x2="180" y2="150" />
          <line x1="180" y1="150" x2="140" y2="270" />
          <line x1="180" y1="150" x2="320" y2="120" />
          <line x1="320" y1="120" x2="410" y2="220" />
          <line x1="140" y1="270" x2="260" y2="330" />
          <line x1="260" y1="330" x2="410" y2="220" />
          <line x1="260" y1="330" x2="200" y2="420" />
          <line x1="60" y1="80" x2="140" y2="270" />
          <line x1="320" y1="120" x2="260" y2="330" />
        </g>
        <g fill="#c5a059">
          <circle cx="60" cy="80" r="4" opacity="0.85" />
          <circle cx="180" cy="150" r="5.5" opacity="0.9" />
          <circle cx="320" cy="120" r="4" opacity="0.7" />
          <circle cx="410" cy="220" r="5" opacity="0.85" />
          <circle cx="140" cy="270" r="4.5" opacity="0.75" />
          <circle cx="260" cy="330" r="6" opacity="0.95" />
          <circle cx="200" cy="420" r="4" opacity="0.6" />
        </g>
        <g fill="none" stroke="#c5a059" opacity="0.18" strokeWidth="1">
          <circle cx="260" cy="330" r="14" />
          <circle cx="180" cy="150" r="12" />
        </g>
      </svg>
    </div>
  );
}

export function PortfolioHome() {
  const { lang, t } = useLanguage();
  const l = LABELS[lang];

  const { data: settings } = useWpData(
    () => getSiteSettings(lang),
    FALLBACK_SETTINGS[lang],
  );
  const { data: stats } = useWpData(() => getStats(lang), FALLBACK_STATS[lang]);
  const { data: expertise } = useWpData(
    () => getFeatureCards("dashboard", lang),
    FALLBACK_EXPERTISE[lang],
  );
  const { data: stack } = useWpData(
    () => getFeatureCards("services", lang),
    FALLBACK_STACK[lang],
  );

  const aboutRef = useReveal<HTMLDivElement>();
  const stackRef = useReveal<HTMLDivElement>();
  const expertiseRef = useReveal<HTMLDivElement>();
  const timelineRef = useReveal<HTMLDivElement>();
  const contactRef = useReveal<HTMLDivElement>();

  const steps = [
    { title: t.steps.step1Title, text: t.steps.step1Desc },
    { title: t.steps.step2Title, text: t.steps.step2Desc },
    { title: t.steps.step3Title, text: t.steps.step3Desc },
  ];

  return (
    <div className="relative">
      <div className="pav-grain"></div>

      {/* ---------- Hero ---------- */}
      <section className="relative z-[2] min-h-[92vh] flex items-center overflow-hidden">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10 grid md:grid-cols-[1.15fr_0.85fr] gap-10 items-center w-full">
          <div>
            <div className="pav-eyebrow mb-6">
              <span className="dot"></span>
              {settings.hero_badge}
            </div>
            <h1 className="font-display font-normal leading-[1.08] tracking-[-0.5px] mb-7 text-[clamp(2.4rem,4.6vw,3.9rem)] text-base-content">
              {settings.hero_title}
            </h1>
            <p className="max-w-[480px] text-base-content/70 text-[17.5px] leading-[1.7] mb-10">
              {settings.hero_subtitle}
            </p>
            <div className="flex flex-wrap gap-4 mb-14">
              <a className="pav-btn pav-btn-primary" href="#contact">
                {settings.hero_cta_primary}{" "}
                <span className="pav-btn-arrow">→</span>
              </a>
              <a className="pav-btn pav-btn-ghost" href={l.heroCtaGhostAnchor}>
                {settings.hero_cta_secondary}
              </a>
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section id="about" className="relative z-[2] pt-[90px] pb-[130px]">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10">
          <div className="pav-label mb-6">
            <span className="bar"></span>
            {l.aboutLabel}
          </div>
          <div ref={aboutRef} className="grid md:grid-cols-2 gap-[60px]">
            <div>
              <h2 className="font-display font-normal text-[clamp(1.9rem,3.4vw,2.6rem)] tracking-[-0.3px] mb-0 text-base-content">
                {settings.about_title}
              </h2>
            </div>
            <div>
              <p className="text-base-content/70 text-[16.5px] mb-5 max-w-[520px]">
                {settings.about_intro}
              </p>
              <ul className="pav-credentials">
                {stats.map((s) => (
                  <li key={s.id}>
                    <span className="tag">→</span>
                    <span>
                      <b>{s.value}</b> {s.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Stack / Capabilities ---------- */}
      <section id="stack" className="relative z-[2] py-[130px]">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10">
          <div className="pav-label mb-6">
            <span className="bar"></span>
            {l.stackLabel}
          </div>
          <h2 className="font-display font-normal text-[clamp(1.9rem,3.4vw,2.6rem)] tracking-[-0.3px] text-base-content">
            {l.stackTitle}
          </h2>
          <div ref={stackRef} className="pav-stack-grid mt-[50px]">
            {stack.map((group) => (
              <div key={group.id} className="pav-stack-col">
                <h4>{group.title}</h4>
                <ul>
                  {group.featuresList.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Expertise ---------- */}
      <section id="expertise" className="relative z-[2] py-[130px]">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10">
          <div className="pav-label mb-6">
            <span className="bar"></span>
            {l.expertiseLabel}
          </div>
          <h2 className="font-display font-normal text-[clamp(1.9rem,3.4vw,2.6rem)] tracking-[-0.3px] text-base-content">
            {l.expertiseTitle}
          </h2>
          <div ref={expertiseRef} className="pav-expertise-list mt-[50px]">
            {expertise.map((row) => (
              <div key={row.id} className="pav-exp-row">
                <h3>
                  <span className="n">→</span>
                  {row.title}
                </h3>
                <p>{row.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Work / Process ---------- */}
      <section id="work" className="relative z-[2] py-[130px]">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10">
          <div className="pav-label mb-6">
            <span className="bar"></span>
            {l.workLabel}
          </div>
          <h2 className="font-display font-normal text-[clamp(1.9rem,3.4vw,2.6rem)] tracking-[-0.3px] text-base-content mb-2">
            {settings.steps_title}
          </h2>
          <p className="text-base-content/70">{settings.steps_subtitle}</p>
          <div ref={timelineRef} className="mt-[50px] flex flex-col">
            {steps.map((step, i) => (
              <div key={step.title} className="pav-t-row">
                <div className="when">{`0${i + 1}`}</div>
                <div className="rail"></div>
                <div className="content">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="relative z-[2] py-[130px] text-center">
        <div ref={contactRef} className="max-w-[640px] mx-auto px-6">
          <div className="pav-label mb-6 justify-center">
            <span className="bar"></span>
            {l.contactLabel}
          </div>
          <h2 className="font-display font-normal text-[clamp(2.1rem,5vw,3.5rem)] text-base-content">
            {settings.contact_title}
          </h2>
          <p className="text-base-content/70 text-[17px] my-6 mx-auto max-w-[460px]">
            {settings.contact_subtitle}
          </p>
          <a
            className="pav-btn pav-btn-primary"
            href={`mailto:${settings.contact_email}`}
          >
            {l.emailCta} <span className="pav-btn-arrow">→</span>
          </a>
          <div className="flex justify-center gap-8 flex-wrap mt-[50px]">
            <a
              href={settings.contact_social_linkedin}
              className="pav-contact-link"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${settings.contact_email}`}
              className="pav-contact-link"
            >
              {settings.contact_email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

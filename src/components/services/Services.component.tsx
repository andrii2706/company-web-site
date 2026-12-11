import { useState } from "react";
import { Link } from "react-router";
import { useWpData } from "../../hooks/useWpData";
import { useLanguage } from "../../i18n/LanguageContext";
import {
  getFaqs,
  getFeatureCards,
  getSiteSettings,
  type WpFaqItem,
  type WpFeatureCard,
  type WpSiteSettings,
} from "../../service/wp";
import { FeatureIcon, CheckIcon } from "../icons/FeatureIcon";
import { AnimatedTitle } from "../motion/AnimatedTitle";
import { Reveal } from "../motion/Reveal";
import { spotlight } from "../motion/spotlight";
import { mailtoHref } from "../../service/safeUrl";

// ---------- Резервний контент (використовується, якщо WordPress тимчасово недоступний) ----------

const FALLBACK_SETTINGS: Record<"uk" | "en", WpSiteSettings> = {
  "uk": {
    "services_title": "Послуги: від сайту до внутрішньої системи",
    "services_subtitle": "Беремо проєкт цілком або підсилюємо вашу команду. Оцінку й план робіт ви отримуєте до старту.",
    "quick_contact_title": "Обговоримо ваш проєкт?",
    "quick_contact_subtitle": "Розкажіть коротко про задачу: протягом одного робочого дня відповімо з питаннями або орієнтовною оцінкою.",
    "quick_contact_button": "Написати нам",
    "contact_email": "pavit202508@gmail.com",
    "faq_title": "Часті запитання"
  },
  "en": {
    "services_title": "Services: from a website to an internal system",
    "services_subtitle": "We take on the whole project or strengthen your team. You get an estimate and a work plan before we start.",
    "quick_contact_title": "Shall we discuss your project?",
    "quick_contact_subtitle": "Tell us briefly about your task: within one business day we'll reply with questions or a rough estimate.",
    "quick_contact_button": "Get in touch",
    "contact_email": "pavit202508@gmail.com",
    "faq_title": "Frequently asked questions"
  }
};

const FALLBACK_FEATURES: Record<"uk" | "en", WpFeatureCard[]> = {
  "uk": [
    {
      "id": 1,
      "title": "Сайти та лендінги",
      "description": "Корпоративні сайти, лендінги й міграція старих сайтів на сучасний стек. Даємо адмінку, в якій ваша команда сама оновлює тексти.",
      "icon": "grid",
      "page": "services",
      "featuresList": [
        "Next.js, React, WordPress, Strapi",
        "Адаптивний дизайн і SEO-база",
        "Адмінка для контенту без програміста"
      ]
    },
    {
      "id": 2,
      "title": "Веб-застосунки та MVP",
      "description": "Кабінети клієнтів, портали та SaaS-продукти. Починаємо з MVP, щоб швидко перевірити ідею, і розвиваємо продукт далі.",
      "icon": "cube",
      "page": "services",
      "featuresList": [
        "Angular, React, Vue.js, Next.js",
        "Node.js, NestJS, REST API",
        "Ролі, доступи, двофакторний вхід"
      ]
    },
    {
      "id": 3,
      "title": "Автоматизація та інтеграції",
      "description": "Замінюємо Excel і ручне перенесення даних веб-системами: зв'язуємо CRM, облік і таблиці, налаштовуємо звіти й вбудовуємо AI у рутинні процеси.",
      "icon": "chart",
      "page": "services",
      "featuresList": [
        "Інтеграції з Salesforce і HubSpot",
        "Імпорт з 1С/BAS, Google Sheets, Apps Script",
        "AI-автоматизація рутинних задач"
      ]
    },
    {
      "id": 4,
      "title": "Підтримка та розвиток",
      "description": "Беремо на підтримку існуючі проєкти: аудит коду, виправлення, новий функціонал і технічна документація для майбутніх розробників.",
      "icon": "shield",
      "page": "services",
      "featuresList": [
        "Аудит і доробка чужого коду",
        "Міграції на сучасний стек",
        "Погодинна оплата зі звітом про роботу"
      ]
    }
  ],
  "en": [
    {
      "id": 1,
      "title": "Websites and landing pages",
      "description": "Corporate websites, landing pages and migration of old sites to a modern stack. You get an admin panel where your team updates content without a developer.",
      "icon": "grid",
      "page": "services",
      "featuresList": [
        "Next.js, React, WordPress, Strapi",
        "Responsive design and SEO basics",
        "Content admin without a developer"
      ]
    },
    {
      "id": 2,
      "title": "Web apps and MVPs",
      "description": "Client portals, dashboards and SaaS products. We start with an MVP to test the idea fast, then grow the product.",
      "icon": "cube",
      "page": "services",
      "featuresList": [
        "Angular, React, Vue.js, Next.js",
        "Node.js, NestJS, REST API",
        "Roles, permissions, two-factor login"
      ]
    },
    {
      "id": 3,
      "title": "Automation and integrations",
      "description": "We replace spreadsheets and manual data entry with web systems: we connect CRM, accounting and spreadsheets, set up reports and add AI to routine processes.",
      "icon": "chart",
      "page": "services",
      "featuresList": [
        "Salesforce and HubSpot integrations",
        "Imports from 1C/BAS, Google Sheets, Apps Script",
        "AI automation of routine tasks"
      ]
    },
    {
      "id": 4,
      "title": "Support and development",
      "description": "We take over existing projects: code audit, fixes, new features and technical documentation for future developers.",
      "icon": "shield",
      "page": "services",
      "featuresList": [
        "Audit and extension of existing code",
        "Migrations to a modern stack",
        "Hourly billing with a work report"
      ]
    }
  ]
};

const FALLBACK_FAQS: Record<"uk" | "en", WpFaqItem[]> = {
  "uk": [
    {
      "id": 1,
      "question": "Скільки коштує розробка?",
      "answer": "Залежить від обсягу. Після короткого брифу даємо оцінку в годинах і фіксований бюджет першого етапу. Підтримку після запуску рахуємо погодинно, зі звітом про виконані роботи."
    },
    {
      "id": 2,
      "question": "Скільки часу займає проєкт?",
      "answer": "Орієнтовно: лендінг 1–2 тижні, корпоративний сайт 3–6 тижнів, MVP веб-застосунку 6–12 тижнів. Точні терміни фіксуємо в плані робіт після брифу."
    },
    {
      "id": 3,
      "question": "Чи можете доробити чи підтримувати існуючий проєкт?",
      "answer": "Так. Спершу робимо аудит коду й описуємо, що є, потім пропонуємо план: виправлення, доробки або поетапну міграцію на сучасний стек."
    },
    {
      "id": 4,
      "question": "На яких технологіях працюєте?",
      "answer": "Front-end: Angular, React, Next.js, Vue.js, TypeScript, Tailwind CSS. Back-end: Node.js, NestJS, REST API. CMS: WordPress, Strapi. Інтеграції: Salesforce, HubSpot, Google Sheets, 1С/BAS."
    },
    {
      "id": 5,
      "question": "Як проходить співпраця?",
      "answer": "Короткий дзвінок, бриф і оцінка, робота спринтами з демо кожні 1–2 тижні, запуск, підтримка. Ви маєте доступ до репозиторію й бачите прогрес з першого тижня."
    },
    {
      "id": 6,
      "question": "Чи підписуєте NDA і чи працюєте з іноземними клієнтами?",
      "answer": "Так, підписуємо NDA до обговорення деталей. Працюємо віддалено, спілкуємось українською та англійською."
    }
  ],
  "en": [
    {
      "id": 1,
      "question": "How much does development cost?",
      "answer": "It depends on the scope. After a short brief we give an estimate in hours and a fixed budget for the first stage. Support after launch is billed hourly, with a report of the work done."
    },
    {
      "id": 2,
      "question": "How long does a project take?",
      "answer": "Roughly: a landing page 1–2 weeks, a corporate website 3–6 weeks, a web app MVP 6–12 weeks. We fix the exact timeline in the work plan after the brief."
    },
    {
      "id": 3,
      "question": "Can you extend or maintain an existing project?",
      "answer": "Yes. First we audit the code and document what's there, then propose a plan: fixes, new features or a step-by-step migration to a modern stack."
    },
    {
      "id": 4,
      "question": "What technologies do you use?",
      "answer": "Front-end: Angular, React, Next.js, Vue.js, TypeScript, Tailwind CSS. Back-end: Node.js, NestJS, REST API. CMS: WordPress, Strapi. Integrations: Salesforce, HubSpot, Google Sheets, 1C/BAS."
    },
    {
      "id": 5,
      "question": "How does working with you look?",
      "answer": "A short call, a brief and estimate, sprints with a demo every 1–2 weeks, launch, support. You get access to the repository and see progress from the first week."
    },
    {
      "id": 6,
      "question": "Do you sign NDAs and work with international clients?",
      "answer": "Yes, we sign an NDA before discussing details. We work remotely and communicate in Ukrainian and English."
    }
  ]
};

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="collapse collapse-plus bg-base-200 border border-primary/15 rounded-sm transition-colors duration-300 hover:border-primary/30">
      <input
        type="checkbox"
        checked={open}
        onChange={() => setOpen((o) => !o)}
        aria-label={question}
      />
      <div className="collapse-title font-medium text-sm text-base-content pr-10">
        {question}
      </div>
      <div className="collapse-content">
        <p className="text-sm text-base-content/70 leading-relaxed">{answer}</p>
      </div>
    </div>
  );
}

export function Services() {
  const { lang, localizePath } = useLanguage();
  const { data: settings } = useWpData(() => getSiteSettings(lang), FALLBACK_SETTINGS[lang]);
  const { data: features } = useWpData(
    () => getFeatureCards("services", lang),
    FALLBACK_FEATURES[lang],
  );
  const { data: faqs } = useWpData(() => getFaqs(lang), FALLBACK_FAQS[lang]);

  return (
    <>
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <AnimatedTitle text={settings.services_title} className="font-display font-normal text-4xl md:text-5xl leading-[1.05] tracking-[-0.5px] mb-6 text-base-content" />
        <p className="text-base-content/70 text-lg leading-relaxed max-w-2xl mx-auto pav-fade-in" style={{ ["--d" as string]: "0.9s" }}>
          {settings.services_subtitle}
        </p>
      </section>

      <section className="max-w-[1180px] mx-auto px-6 pb-24">
        <Reveal stagger className="grid md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.id} onMouseMove={spotlight} className="pav-spot bg-base-200 border border-primary/15 rounded-sm p-8 transition-all duration-300 ease-out hover:border-primary/35 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
              <span className="pav-ico"><FeatureIcon icon={f.icon} /></span>
              <h3 className="font-display font-semibold text-xl mb-3 text-base-content">
                {f.title}
              </h3>
              <p className="text-base-content/60 text-sm leading-relaxed mb-5">
                {f.description}
              </p>
              {f.featuresList.length > 0 && (
                <ul className="space-y-2 text-sm">
                  {f.featuresList.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-base-content/80">
                      <CheckIcon />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Reveal>
      </section>

      <section className="max-w-[1180px] mx-auto px-6 pb-24">
        <Reveal className="rounded-md bg-base-200 border border-primary/20 px-8 py-14 md:py-16 grid md:grid-cols-[1.4fr_1fr] gap-10 items-center">
          <div>
            <h2 className="font-display font-normal text-3xl md:text-4xl text-base-content mb-4">
              {settings.quick_contact_title}
            </h2>
            <p className="text-muted mb-2 max-w-md">
              {settings.quick_contact_subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to={localizePath("/contact-us")}
              className="pav-btn pav-btn-primary pav-btn-shine w-full"
            >
              {settings.quick_contact_button}
            </Link>
            <a
              href={mailtoHref(settings.contact_email)}
              className="pav-btn pav-btn-ghost w-full"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path d="M3 5L10 11L17 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="3" y="4" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              {settings.contact_email}
            </a>
          </div>
        </Reveal>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-32">
        <h2 className="font-display font-normal text-3xl md:text-4xl text-center mb-12 text-base-content">
          {settings.faq_title}
        </h2>
        <Reveal stagger className="space-y-3">
          {faqs.map((faq) => (
            <FaqItem key={faq.id} question={faq.question} answer={faq.answer} />
          ))}
        </Reveal>
      </section>
    </>
  );
}

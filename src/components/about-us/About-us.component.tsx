import { Link } from "react-router";
import { useWpData } from "../../hooks/useWpData";
import { useLanguage } from "../../i18n/LanguageContext";
import {
  getFeatureCards,
  getSiteSettings,
  getStats,
  getTeam,
  type WpFeatureCard,
  type WpSiteSettings,
  type WpStat,
  type WpTeamMember,
} from "../../service/wp";
import { FeatureIcon } from "../icons/FeatureIcon";
import { AnimatedTitle } from "../motion/AnimatedTitle";
import { CountUp } from "../motion/CountUp";
import { Reveal } from "../motion/Reveal";
import { spotlight } from "../motion/spotlight";
import { safeHexColor } from "../../service/safeUrl";

// ---------- Резервний контент (використовується, якщо WordPress тимчасово недоступний) ----------

const FALLBACK_SETTINGS: Record<"uk" | "en", WpSiteSettings> = {
  "uk": {
    "about_badge": "Комерційна розробка з 2021 року",
    "about_title": "Досвід enterprise-проєктів для бізнесу будь-якого розміру",
    "about_intro": "За нами 5+ років комерційної розробки: платформи пошуку й контенту, системи обліку робочого часу, клієнтські платформи з мікросервісною архітектурою, корпоративні сайти на WordPress і HubSpot. Ми не лише закриваємо задачі: продумуємо архітектуру, чесно оцінюємо терміни й документуємо рішення, щоб продукт легко розвивався після запуску.",
    "story_title": "Як з'явилась PAV IT",
    "story_p1": "Засновник PAV IT Андрій Паславський з 2021 року розробляє комерційні продукти в львівських IT-компаніях wwWestSolution і Sombra: пошукові платформи, системи обліку часу, клієнтські платформи з мікросервісною архітектурою, корпоративні сайти.",
    "story_p2": "На цих проєктах стало видно: бізнесу часто бракує не розробників, а команди, яка відповідає за результат цілком: від оцінки й архітектури до документації та підтримки після запуску.",
    "story_p3": "Так у 2026 році з'явилась PAV IT: невелика команда розробників і бізнес-аналітика, що працює напряму з клієнтами. Ми беремо проєкти, які можемо зробити добре, і лишаємось поруч після релізу.",
    "principles_title": "Принципи, якими керуємось",
    "principles_subtitle": "Те, що ви помітите з першого дзвінка, а не гасла на сайті.",
    "team_title": "Команда",
    "team_subtitle": "Невелика команда: ви спілкуєтесь напряму з тими, хто пише код.",
    "join_title": "Хочете працювати з нами?",
    "join_subtitle": "Шукаємо розробників і дизайнерів, яким не байдуже до деталей. Надішліть резюме або посилання на портфоліо.",
    "join_button": "Написати нам"
  },
  "en": {
    "about_badge": "Building commercial software since 2021",
    "about_title": "Enterprise experience for businesses of any size",
    "about_intro": "We bring 5+ years of commercial development: search and content platforms, time-tracking systems, client platforms with a microservice architecture, corporate websites on WordPress and HubSpot. We don't just close tickets: we think through the architecture, give honest estimates and document our decisions, so the product is easy to grow after launch.",
    "story_title": "How PAV IT started",
    "story_p1": "Since 2021, PAV IT founder Andrii Paslavskyi has built commercial products at Lviv IT companies wwWestSolution and Sombra: search platforms, time-tracking systems, client platforms with a microservice architecture, corporate websites.",
    "story_p2": "Those projects made one thing clear: businesses often lack not developers, but a team that owns the whole result, from estimate and architecture to documentation and support after launch.",
    "story_p3": "That's how PAV IT started in 2026: a small team of developers and a business analyst working directly with clients. We take on projects we can do well, and we stay with you after release.",
    "principles_title": "Principles we work by",
    "principles_subtitle": "What you'll notice from the first call, not slogans on a website.",
    "team_title": "The team",
    "team_subtitle": "A small team: you talk directly to the people who write the code.",
    "join_title": "Want to work with us?",
    "join_subtitle": "We're looking for developers and designers who care about details. Send us your CV or portfolio link.",
    "join_button": "Write to us"
  }
};

const FALLBACK_STATS: Record<"uk" | "en", WpStat[]> = {
  "uk": [
    {
      "id": 1,
      "value": "5+",
      "label": "років комерційної розробки"
    },
    {
      "id": 2,
      "value": "7+",
      "label": "комерційних проєктів у портфоліо"
    },
    {
      "id": 3,
      "value": "4",
      "label": "фреймворки: Angular, React, Next.js, Vue"
    },
    {
      "id": 4,
      "value": "24 год",
      "label": "на відповідь на запит"
    }
  ],
  "en": [
    {
      "id": 1,
      "value": "5+",
      "label": "years of commercial development"
    },
    {
      "id": 2,
      "value": "7+",
      "label": "commercial projects in our portfolio"
    },
    {
      "id": 3,
      "value": "4",
      "label": "frameworks: Angular, React, Next.js, Vue"
    },
    {
      "id": 4,
      "value": "24 h",
      "label": "to reply to your request"
    }
  ]
};

const FALLBACK_PRINCIPLES: Record<"uk" | "en", WpFeatureCard[]> = {
  "uk": [
    {
      "id": 1,
      "title": "Чесна оцінка",
      "description": "Називаємо терміни й бюджет до старту і одразу попереджаємо, якщо щось змінюється. Без сюрпризів у рахунку.",
      "icon": "clock",
      "page": "about",
      "featuresList": []
    },
    {
      "id": 2,
      "title": "Архітектура на виріст",
      "description": "Пишемо код, який через рік зможе підтримувати інша команда: зрозуміла структура, перевикористовні компоненти, документація.",
      "icon": "grid",
      "page": "about",
      "featuresList": []
    },
    {
      "id": 3,
      "title": "Ваш код і дані належать вам",
      "description": "Репозиторій, доступи й документація належать клієнту. Працюємо за NDA, коли це потрібно.",
      "icon": "lock",
      "page": "about",
      "featuresList": []
    }
  ],
  "en": [
    {
      "id": 1,
      "title": "Honest estimates",
      "description": "We name the timeline and budget before we start and tell you right away if anything changes. No surprises on the invoice.",
      "icon": "clock",
      "page": "about",
      "featuresList": []
    },
    {
      "id": 2,
      "title": "Architecture that scales",
      "description": "We write code another team could maintain a year from now: clear structure, reusable components, documentation.",
      "icon": "grid",
      "page": "about",
      "featuresList": []
    },
    {
      "id": 3,
      "title": "Your code and data stay yours",
      "description": "The repository, access and documentation belong to the client. We work under NDA when needed.",
      "icon": "lock",
      "page": "about",
      "featuresList": []
    }
  ]
};

const FALLBACK_TEAM: Record<"uk" | "en", WpTeamMember[]> = {
  "uk": [
    {
      "id": 1,
      "name": "Андрій Паславський",
      "role": "Засновник, Lead Front-End Developer",
      "color": "#8A5A2B"
    }
  ],
  "en": [
    {
      "id": 1,
      "name": "Andrii Paslavskyi",
      "role": "Founder, Lead Front-End Developer",
      "color": "#8A5A2B"
    }
  ]
};

export function AboutUs() {
  const { lang, localizePath } = useLanguage();
  const { data: settings } = useWpData(() => getSiteSettings(lang), FALLBACK_SETTINGS[lang]);
  const { data: stats } = useWpData(() => getStats(lang), FALLBACK_STATS[lang]);
  const { data: principles } = useWpData(() => getFeatureCards("about", lang), FALLBACK_PRINCIPLES[lang]);
  const { data: team } = useWpData(() => getTeam(lang), FALLBACK_TEAM[lang]);

  return (
    <>
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="pav-fade-in inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-6">
          {settings.about_badge}
        </div>
        <AnimatedTitle text={settings.about_title} className="font-display font-normal text-4xl md:text-5xl leading-[1.05] tracking-[-0.5px] mb-6 text-base-content" />
        <p className="text-base-content/70 text-lg leading-relaxed max-w-2xl mx-auto pav-fade-in" style={{ ["--d" as string]: "0.9s" }}>{settings.about_intro}</p>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <Reveal stagger className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.id} className="bg-base-200 border border-primary/15 rounded-sm p-6 text-center">
              <p className="font-display text-3xl font-semibold mb-1 text-primary"><CountUp value={stat.value} /></p>
              <p className="text-sm text-muted">{stat.label}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="bg-base-200/40 border-y border-primary/15">
        <Reveal className="max-w-5xl mx-auto px-6 py-32 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display font-normal text-3xl md:text-4xl mb-5 text-base-content">{settings.story_title}</h2>
            <div className="space-y-4 text-base-content/70 leading-relaxed">
              <p>{settings.story_p1}</p>
              <p>{settings.story_p2}</p>
              <p>{settings.story_p3}</p>
            </div>
          </div>
          <div className="bg-base-200 border border-primary/15 rounded-sm p-3">
            <div className="bg-base-300/60 rounded-sm p-5 space-y-3">
              <div className="bg-base-100 rounded-lg p-4 border border-primary/15 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary flex-shrink-0"></div>
                <div className="space-y-1.5 flex-1">
                  <div className="h-2 w-2/3 bg-primary/20 rounded-full"></div>
                  <div className="h-2 w-1/3 bg-primary/10 rounded-full"></div>
                </div>
              </div>
              <div className="bg-base-100 rounded-lg p-4 border border-primary/15 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-secondary flex-shrink-0"></div>
                <div className="space-y-1.5 flex-1">
                  <div className="h-2 w-3/4 bg-primary/20 rounded-full"></div>
                  <div className="h-2 w-1/2 bg-primary/10 rounded-full"></div>
                </div>
              </div>
              <div className="bg-base-100 rounded-lg p-4 border border-primary/15 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-muted-2 flex-shrink-0"></div>
                <div className="space-y-1.5 flex-1">
                  <div className="h-2 w-1/2 bg-primary/20 rounded-full"></div>
                  <div className="h-2 w-1/3 bg-primary/10 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="max-w-[1180px] mx-auto px-6 py-32">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h2 className="font-display font-normal text-3xl md:text-4xl mb-4 text-base-content">{settings.principles_title}</h2>
          <p className="text-base-content/70">{settings.principles_subtitle}</p>
        </div>
        <Reveal stagger className="grid md:grid-cols-3 gap-6">
          {principles.map((p) => (
            <div key={p.id} onMouseMove={spotlight} className="pav-spot bg-base-200 border border-primary/15 rounded-sm p-7 transition-all duration-300 ease-out hover:border-primary/35 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
              <span className="pav-ico"><FeatureIcon icon={p.icon} size="sm" /></span>
              <h3 className="font-display font-semibold text-lg mb-2 text-base-content">{p.title}</h3>
              <p className="text-base-content/60 text-sm leading-relaxed">{p.description}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="bg-base-200/40 border-y border-primary/15">
        <div className="max-w-[1180px] mx-auto px-6 py-32">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="font-display font-normal text-3xl md:text-4xl mb-4 text-base-content">{settings.team_title}</h2>
            <p className="text-base-content/70">{settings.team_subtitle}</p>
          </div>
          <Reveal stagger className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member.id} className="text-center">
                <div
                  className="w-20 h-20 rounded-full mx-auto mb-4"
                  style={{ background: safeHexColor(member.color, "#8A5A2B") }}
                ></div>
                <p className="font-medium text-sm text-base-content">{member.name}</p>
                <p className="text-xs text-muted">{member.role}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1180px] mx-auto px-6 py-32">
        <div className="rounded-md bg-base-200 border border-primary/20 px-8 py-16 md:py-20 text-center">
          <h2 className="font-display font-normal text-3xl md:text-4xl text-base-content mb-4">
            {settings.join_title}
          </h2>
          <p className="text-muted mb-8 max-w-md mx-auto">{settings.join_subtitle}</p>
          <Link to={localizePath("/contact-us")} className="pav-btn pav-btn-primary pav-btn-shine">
            {settings.join_button}
          </Link>
        </div>
      </section>
    </>
  );
}

/**
 * Словник статичних текстів інтерфейсу (навігація, кнопки, підписи форми).
 *
 * Основний маркетинговий контент (заголовки, описи, FAQ, тарифи тощо) живе
 * у WordPress і перекладається там через поле "lang" на кожному записі —
 * цей файл лише для "хрому" сайту, який ніколи не редагує копірайтер
 * через адмінку (лейбли форм, навігація, службові підписи).
 */

export type Lang = "uk" | "en";

export interface Translations {
  nav: { home: string; about: string; services: string; contact: string };
  header: { login: string; tryFree: string };
  footer: {
    product: string;
    features: string;
    pricing: string;
    demo: string;
    company: string;
    aboutUs: string;
    contacts: string;
    privacy: string;
    terms: string;
  };
  contactForm: {
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    company: string;
    companyPlaceholder: string;
    topic: string;
    topicOptions: string[];
    message: string;
    messagePlaceholder: string;
    submit: string;
  };
  contactInfo: { email: string; support: string; office: string; social: string };
  steps: {
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
  };
  console: { comment: string };
  langSwitch: { uk: string; en: string };
}

export const translations: Record<Lang, Translations> = {
  uk: {
    nav: { home: "Головна", about: "Про нас", services: "Послуги", contact: "Контакти" },
    header: { login: "Контакти", tryFree: "Обговорити проєкт" },
    footer: {
      product: "Послуги",
      features: "Що ми робимо",
      pricing: "Як ми працюємо",
      demo: "Часті запитання",
      company: "Компанія",
      aboutUs: "Про нас",
      contacts: "Контакти",
      privacy: "Конфіденційність",
      terms: "Умови використання",
    },
    contactForm: {
      name: "Ім'я",
      namePlaceholder: "Андрій Петренко",
      email: "Робоча пошта",
      emailPlaceholder: "name@company.com",
      company: "Компанія",
      companyPlaceholder: "Назва компанії",
      topic: "Тема звернення",
      topicOptions: ["Новий сайт або лендінг", "Веб-застосунок / MVP", "Автоматизація та інтеграції", "Підтримка існуючого проєкту", "Інше"],
      message: "Повідомлення",
      messagePlaceholder: "Розкажіть коротко про вашу задачу...",
      submit: "Надіслати повідомлення",
    },
    contactInfo: {
      email: "Електронна пошта",
      support: "Графік роботи",
      office: "Офіс",
      social: "Соціальні мережі",
    },
    steps: {
      step1Title: "Знайомство й оцінка",
      step1Desc: "Короткий дзвінок і бриф. За 2–3 робочі дні надсилаємо план робіт, терміни та бюджет першого етапу.",
      step2Title: "Розробка спринтами",
      step2Desc: "Працюємо ітераціями по 1–2 тижні й показуємо результат на демо. Ви бачите прогрес і можете змінювати пріоритети.",
      step3Title: "Запуск і підтримка",
      step3Desc: "Публікуємо проєкт, передаємо доступи й документацію. Після релізу підтримуємо й розвиваємо продукт погодинно, зі звітом про роботу.",
    },
    console: { comment: "// pav-it: запуск проєкту" },
    langSwitch: { uk: "UA", en: "EN" },
  },
  en: {
    nav: { home: "Home", about: "About", services: "Services", contact: "Contact" },
    header: { login: "Contact", tryFree: "Discuss a project" },
    footer: {
      product: "Services",
      features: "What we do",
      pricing: "How we work",
      demo: "FAQ",
      company: "Company",
      aboutUs: "About us",
      contacts: "Contact",
      privacy: "Privacy",
      terms: "Terms of use",
    },
    contactForm: {
      name: "Name",
      namePlaceholder: "John Carter",
      email: "Work email",
      emailPlaceholder: "name@company.com",
      company: "Company",
      companyPlaceholder: "Company name",
      topic: "Subject",
      topicOptions: ["New website or landing page", "Web app / MVP", "Automation and integrations", "Support for an existing project", "Other"],
      message: "Message",
      messagePlaceholder: "Briefly describe your project...",
      submit: "Send message",
    },
    contactInfo: {
      email: "Email",
      support: "Working hours",
      office: "Office",
      social: "Social media",
    },
    steps: {
      step1Title: "Intro and estimate",
      step1Desc: "A short call and a brief. Within 2–3 business days you get a work plan, timeline and budget for the first stage.",
      step2Title: "Development in sprints",
      step2Desc: "We work in 1–2 week iterations and show the result at a demo. You see the progress and can change priorities.",
      step3Title: "Launch and support",
      step3Desc: "We publish the project and hand over access and documentation. After release we support and grow the product hourly, with a work report.",
    },
    console: { comment: "// pav-it: project launch" },
    langSwitch: { uk: "UA", en: "EN" },
  },
};

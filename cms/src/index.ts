import fs from 'node:fs';
import path from 'node:path';
import type { Core, UID } from '@strapi/strapi';

/** Типи контенту, які публічний сайт читає без авторизації (лише читання). */
const PUBLIC_READ: Record<string, Array<'find' | 'findOne'>> = {
  'api::site-setting.site-setting': ['find'],
  'api::feature.feature': ['find', 'findOne'],
  'api::stat.stat': ['find', 'findOne'],
  'api::faq.faq': ['find', 'findOne'],
  'api::team-member.team-member': ['find', 'findOne'],
};

const DEFAULT_LOCALE = 'uk';
const LOCALES = [
  { code: 'uk', name: 'Українська (uk)' },
  { code: 'en', name: 'English (en)' },
];

type Entry = Record<string, unknown>;
interface LangSeed {
  settings: Entry;
  features: Entry[];
  stats: Entry[];
  faqs: Entry[];
  team: Entry[];
}

async function ensureLocales(strapi: Core.Strapi) {
  const locales = strapi.plugin('i18n').service('locales');
  for (const locale of LOCALES) {
    const existing = await strapi.db.query('plugin::i18n.locale').findOne({ where: { code: locale.code } });
    if (!existing) await locales.create(locale);
  }
  const current = await locales.getDefaultLocale();
  if (current !== DEFAULT_LOCALE) await locales.setDefaultLocale({ code: DEFAULT_LOCALE });
}

/** Публічна роль: лише читання наших типів. Права, яких тут немає, не додаються. */
async function ensurePublicReadAccess(strapi: Core.Strapi) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!role) return;
  for (const [uid, actions] of Object.entries(PUBLIC_READ)) {
    for (const action of actions) {
      const name = `${uid}.${action}`;
      const exists = await strapi.db
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action: name, role: role.id } });
      if (!exists) {
        await strapi.db.query('plugin::users-permissions.permission').create({ data: { action: name, role: role.id } });
      }
    }
  }
}

/** Сайт не має кабінетів користувачів — вимикаємо публічну реєстрацію (за замовчуванням Strapi її дозволяє). */
async function disablePublicRegistration(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'plugin', name: 'users-permissions', key: 'advanced' });
  const advanced = (await store.get()) as Entry | null;
  if (advanced && advanced.allow_register !== false) {
    await store.set({ value: { ...advanced, allow_register: false } });
  }
}

/** uk-запис створюється першим, en додається як переклад того самого документа. */
async function seedLocalized(strapi: Core.Strapi, uid: UID.ContentType, uk: Entry[], en: Entry[]) {
  const documents = strapi.documents(uid as UID.ContentType);
  for (let i = 0; i < uk.length; i++) {
    const created = await documents.create({ data: uk[i], locale: 'uk', status: 'published' } as never);
    await documents.update({ documentId: created.documentId, data: en[i], locale: 'en', status: 'published' } as never);
  }
}

/**
 * Перший запуск: CMS заповнюється поточними текстами сайту (UA + EN).
 * Тип, у якому вже є хоч один запис, не чіпається — повторний запуск дублікатів не створює.
 * Вимкнути: CMS_SEED=false.
 */
async function seedContent(strapi: Core.Strapi) {
  if (process.env.CMS_SEED === 'false') return;
  const file = path.join(strapi.dirs.app.src, 'seed', 'seed-data.json');
  if (!fs.existsSync(file)) return;
  const seed = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<'uk' | 'en', LangSeed>;
  const isEmpty = async (uid: string) => (await strapi.db.query(uid as UID.Schema).count()) === 0;

  if (await isEmpty('api::site-setting.site-setting')) {
    await seedLocalized(strapi, 'api::site-setting.site-setting', [seed.uk.settings], [seed.en.settings]);
    strapi.log.info('[seed] Тексти сайту створено (uk, en)');
  }
  const lists: Array<[UID.ContentType, keyof Omit<LangSeed, 'settings'>]> = [
    ['api::feature.feature', 'features'],
    ['api::stat.stat', 'stats'],
    ['api::faq.faq', 'faqs'],
    ['api::team-member.team-member', 'team'],
  ];
  for (const [uid, key] of lists) {
    if (!(await isEmpty(uid))) continue;
    await seedLocalized(strapi, uid, seed.uk[key], seed.en[key]);
    strapi.log.info(`[seed] ${uid}: ${seed.uk[key].length} записів (uk, en)`);
  }
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureLocales(strapi);
    await ensurePublicReadAccess(strapi);
    await disablePublicRegistration(strapi);
    await seedContent(strapi);
  },
};

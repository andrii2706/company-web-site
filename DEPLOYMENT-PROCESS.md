# PAV IT — деплой (сайт + CMS)

Схема: **сайт (React, статичні файли) на InfinityFree** + **CMS (Strapi 5, Node.js) на окремому хостингу**.
InfinityFree запускає лише PHP, тому Strapi там працювати не може — йому потрібен хостинг з Node.js
і постійною базою даних (PostgreSQL).

## 1. CMS (Strapi) — один раз

Підходить будь-який хостинг з Node.js 22+: Strapi Cloud, Railway, Render, VPS.
База — PostgreSQL (у хостингу або окремо, напр. Neon). SQLite-файл для продакшну не підходить:
на більшості хмар диск очищається при перезапуску.

1. Створіть сервіс із цього репозиторію, **Root directory: `cms`**.
   - Build: `npm ci && npm run build`
   - Start: `npm run start`
2. Змінні оточення (значення — нові, не з локального `.env`):

   | Змінна | Значення |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `APP_KEYS` | 4 випадкові рядки через кому |
   | `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` | випадкові рядки |
   | `DATABASE_CLIENT` | `postgres` |
   | `DATABASE_URL` | рядок підключення до PostgreSQL |
   | `DATABASE_SSL` | `true` (для хмарних баз) |
   | `CORS_ORIGINS` | `https://pav-it.ct.ws` |

   Випадковий рядок: `node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"`.
3. Після першого деплою відкрийте `https://<адреса-cms>/admin`, створіть адміністратора.
   Контент заповниться автоматично (як локально).
4. Перевірка: `https://<адреса-cms>/api/site-setting?locale=uk` повертає JSON з текстами.

## 2. Сайт (React → InfinityFree)

1. GitHub → репозиторій → **Settings → Secrets and variables → Actions → Variables** →
   `VITE_CMS_URL` = `https://<адреса-cms>` (без `/api`).
2. Секрети FTP (`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`) — як і раніше.
3. Push у `main` → Actions збирає сайт з цією адресою (вона ж потрапляє в CSP) і заливає `dist/` по FTP.

## 3. Після переходу

- Перевірте сайт: DevTools → Network → запити `…/api/…` зі статусом 200.
- Змініть будь-який текст у CMS → Publish → оновіть сайт: зміна видна.
- WordPress (`pav-it-be`) на InfinityFree більше не потрібен. Коли переконаєтесь, що все працює,
  зробіть експорт бази на згадку й видаліть WordPress-файли та базу з хостингу —
  непотрібна адмінка, яку ніхто не оновлює, найчастіше й зламують.

## Якщо щось не працює

| Симптом | Причина |
| --- | --- |
| Сайт показує резервні тексти, у Network помилка CORS | Адреса сайту не в `CORS_ORIGINS` CMS |
| Помилка CSP `connect-src` у консолі | `VITE_CMS_URL` не задано в GitHub Variables під час збірки |
| `404` на `/api/...` | Запис не опубліковано (Publish) або неправильна адреса CMS |
| CMS «забуває» контент після перезапуску | Використовується SQLite замість PostgreSQL |

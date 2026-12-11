# Безпека сайту PAV IT

## Що вже зроблено в коді

- **Залежності без відомих вразливостей** — `npm audit` чистий (оновлено react-router, vite та dev-залежності).
  Під час деплою `npm audit --omit=dev --audit-level=high` зупиняє збірку, якщо з'явиться серйозна вразливість.
- **Content-Security-Policy** — meta-тег у кожній сторінці продакшн-збірки (`vite.config.ts`):
  скрипти лише з нашого домену (без inline і `eval`), шрифти лише з Google Fonts,
  запити лише до `/wp-json` (або до `VITE_WP_API_URL`), заборонені `<object>`, підміна `<base>` і відправка форм на чужі адреси.
  Якщо додаватимете сторонній скрипт (аналітика, чат), його домен треба дописати в `script-src`/`connect-src`.
- **Посилання з WordPress перевіряються** (`src/service/safeUrl.ts`): у `href` потрапляють лише `http(s)`-адреси та коректні
  адреси пошти, у `style` — лише hex-колір. `javascript:`/`data:`-посилання з адмінки не спрацюють.
- **Тексти з WordPress** виводяться як текст (React екранує їх), `dangerouslySetInnerHTML` у проєкті не використовується.
- **JSON-LD у prerender** екранує `<`, щоб текст не міг закрити тег `</script>`.
- **GitHub Actions**: токен лише на читання, дії закріплені на комітах (FTP-пароль не потрапить у підмінений тег),
  `persist-credentials: false`, один деплой за раз. Неактивні старі workflow (`.github/worflows/deploy.yml`,
  `deploy-workflow.yml`) видалено.
- **`.env`-файли** не потрапляють у git (крім `.env.example`).

## Що треба зробити вручну (поза цим репозиторієм)

### 1. Заголовки безпеки на хостингу
Meta-тег не вміє задавати частину захистів. Деплой навмисно не перезаписує `.htaccess` (там правила WordPress),
тому додайте в `htdocs/.htaccess` вручну, над блоком `# BEGIN WordPress`:

```apache
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
</IfModule>

RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

Після цього перевірте сайт і адмінку: якщо хостинг не підтримує `mod_headers`, блок просто не спрацює.

### 2. FTP-пароль іде відкритим текстом
`FTP-Deploy-Action` за замовчуванням використовує звичайний FTP. Якщо InfinityFree приймає FTPS (FTP over TLS),
додайте в крок деплою `protocol: ftps` і перевірте один запуск у вкладці Actions.
Якщо FTP-пароль колись публікувався або передавався в листах/чатах — змініть його в панелі хостингу й у GitHub Secrets.

### 3. WordPress (`pav-it-be`)
- Надійний пароль і двофакторний вхід для всіх адміністраторів; без зайвих акаунтів з роллю Administrator.
- Закрийте список користувачів у REST API (`/wp-json/wp/v2/users` показує логіни): плагін безпеки
  (Wordfence / Solid Security) або фільтр `rest_endpoints`.
- У `wp-config.php`: `define('DISALLOW_FILE_EDIT', true);` — редактор PHP-файлів в адмінці вимкнено.
- Вимкніть XML-RPC, якщо він не потрібен (його часто використовують для підбору паролів).
- Регулярно оновлюйте WordPress, ACF і CPT UI.

### 4. Форма на сторінці «Контакти»
Зараз форма нікуди не надсилає дані — лише показує екран «Повідомлення надіслано».
Коли підключатимете відправку: перевірка полів на сервері, обмеження частоти запитів, captcha (наприклад, Cloudflare Turnstile),
і домен сервісу відправки — у `connect-src`/`form-action` CSP у `vite.config.ts`.

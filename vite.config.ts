import { defineConfig, loadEnv, type Plugin } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

// Адреса локальної CMS (Strapi з папки cms/: npm run develop).
// Змініть тут, якщо CMS запущена на іншому порту.
const CMS_DEV_TARGET = "http://localhost:1337";

/**
 * Content-Security-Policy для продакшн-збірки (meta-тег у кожному HTML, і в prerender теж).
 * Скрипти — лише з нашого домену (жодних inline/eval), шрифти — Google Fonts,
 * запити — лише до нашого домену та CMS (VITE_CMS_URL).
 * У dev-режимі не додається: Vite/HMR потребують inline-скриптів.
 * frame-ancestors та інші заголовки meta-тег задати не може — див. SECURITY.md.
 */
function contentSecurityPolicy(cmsUrl: string | undefined): Plugin {
  const connect = ["'self'"];
  if (cmsUrl) connect.push(new URL(cmsUrl).origin);

  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    `connect-src ${connect.join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");

  const tags =
    `<meta http-equiv="Content-Security-Policy" content="${policy}" />\n` +
    `    <meta name="referrer" content="strict-origin-when-cross-origin" />`;

  return {
    name: "pav-content-security-policy",
    apply: "build",
    // Одразу після <meta charset>: кодування має лишатися першим, а CSP — стояти до будь-яких ресурсів.
    transformIndexHtml(html) {
      const charset = /<meta charset="[^"]*"\s*\/?>/i;
      if (!charset.test(html)) throw new Error("index.html: не знайдено <meta charset>, CSP нікуди вставити");
      return html.replace(charset, (tag) => `${tag}\n    ${tags}`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      contentSecurityPolicy(env.VITE_CMS_URL),
    ],
    server: {
      proxy: {
        // Усе, що React запитує як "/api/...", піде в локальну CMS,
        // але для браузера це виглядає як один і той самий origin —
        // тому під час розробки CORS не заважає.
        "/api": {
          target: CMS_DEV_TARGET,
          changeOrigin: true,
        },
      },
    },
  };
});

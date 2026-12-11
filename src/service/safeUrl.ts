/**
 * Посилання з WordPress потрапляють у href без участі розробника, тому перевіряємо їх:
 * зламаний акаунт редактора або помилка в адмінці не повинні дати змогу вставити
 * `javascript:`/`data:`-посилання чи підмінити адресу пошти.
 */

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;

/** Повертає URL, лише якщо це http(s)-адреса або внутрішній шлях/якір; інакше fallback. */
export function safeHref(value: string | undefined | null, fallback = "#"): string {
  const url = (value ?? "").trim();
  if (!url) return fallback;
  if (url.startsWith("#") || (url.startsWith("/") && !url.startsWith("//"))) return url;
  try {
    const { protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:" ? url : fallback;
  } catch {
    return fallback;
  }
}

/** Чи схоже значення на звичайну адресу пошти (без пробілів, параметрів mailto тощо). */
export function isEmail(value: string | undefined | null): value is string {
  return !!value && EMAIL_RE.test(value.trim());
}

/** mailto:-посилання лише для коректної адреси пошти; інакше fallback. */
export function mailtoHref(email: string | undefined | null, fallback = "#contact"): string {
  return isEmail(email) ? `mailto:${email.trim()}` : fallback;
}

/** Колір з адмінки (поле color у команді) — лише hex, щоб у style не потрапило нічого іншого. */
export function safeHexColor(value: string | undefined | null, fallback: string): string {
  const color = (value ?? "").trim();
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : fallback;
}

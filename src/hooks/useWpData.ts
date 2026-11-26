import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Для текстів сайту (об'єкт) значення з WordPress накладаються поверх fallback:
 * поле, яке в адмінці порожнє або ще не створене, бере вбудований текст.
 * Порожній список (записів ще немає) теж лишає вбудований контент.
 */
function mergeWithFallback<T>(result: T, fallback: T): T {
  if (isPlainObject(result) && isPlainObject(fallback)) {
    const merged: Record<string, unknown> = { ...fallback };
    for (const [key, value] of Object.entries(result)) {
      if (typeof value === "string" ? value.trim() !== "" : value != null) merged[key] = value;
    }
    return merged as T;
  }
  if (Array.isArray(result) && result.length === 0 && Array.isArray(fallback)) return fallback;
  return result;
}

interface LoadedState<T> {
  lang: string;
  data: T;
  isFallback: boolean;
}

/**
 * Універсальний хук для завантаження контенту з WordPress.
 *
 * - Поки дані вантажаться або якщо WP недоступний — показуємо fallback.
 * - Дані прив'язані до мови: при перемиканні UA/EN React не перемонтовує
 *   сторінку (маршрути "/" і "/en" рендерять ті самі компоненти), тому хук
 *   сам перезавантажує контент для нової мови, а до того показує fallback
 *   цієї мови, а не старі дані іншою мовою.
 */
export function useWpData<T>(fetcher: () => Promise<T>, fallback: T) {
  const { lang } = useLanguage();
  const [loaded, setLoaded] = useState<LoadedState<T> | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetcher()
      .then((result) => {
        if (!cancelled) setLoaded({ lang, data: mergeWithFallback(result, fallback), isFallback: false });
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn("[PAV IT] Не вдалося завантажити контент з WordPress, показуємо резервний текст:", err);
        setLoaded({ lang, data: fallback, isFallback: true });
      });

    return () => {
      cancelled = true;
    };
    // fetcher і fallback нові на кожному рендері; перезапуск потрібен лише при зміні мови.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const current = loaded && loaded.lang === lang ? loaded : null;
  return {
    data: current ? current.data : fallback,
    loading: current === null,
    isFallback: current ? current.isFallback : true,
  };
}

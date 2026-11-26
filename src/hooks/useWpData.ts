import { useEffect, useState } from "react";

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

/**
 * Універсальний хук для завантаження контенту з WordPress.
 *
 * Якщо WP недоступний (наприклад, ще не піднятий локально, або тимчасово впав),
 * компонент не "ламається" — просто показує fallback (той самий текст,
 * що був захардкоджений раніше), щоб сайт завжди залишався робочим.
 */
export function useWpData<T>(fetcher: () => Promise<T>, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetcher()
      .then((result) => {
        if (cancelled) return;
        setData(mergeWithFallback(result, fallback));
        setIsFallback(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn("[Pav It] Не вдалося завантажити контент з WordPress, показуємо резервний текст:", err);
        setData(fallback);
        setIsFallback(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, isFallback };
}

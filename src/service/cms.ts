/**
 * Клієнт для CMS сайту (Strapi 5, папка cms/ у цьому репозиторії).
 *
 * Типи контенту (лише читання, публічно):
 *  - site-setting   — одиничні тексти сайту (перший екран, про нас, контакти, футер);
 *  - features       — картки послуг; поле page: services | dashboard (експертиза) | about (принципи);
 *  - stats, faqs, team-members.
 * Усі типи мають дві мови (uk — основна, en). Якщо англійського перекладу ще немає,
 * показуємо українську версію, а не порожній блок.
 *
 * Адреса CMS:
 *  - локально Vite проксує "/api" на http://localhost:1337 (vite.config.ts), змінна не потрібна;
 *  - у продакшні — VITE_CMS_URL, напр. https://cms.example.com (без /api у кінці).
 */

import type { Lang } from "../i18n/translations";

const CMS_URL: string = ((import.meta.env.VITE_CMS_URL as string | undefined) ?? "").replace(/\/+$/, "");

// ---------- Типи, з якими працюють компоненти ----------

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  color: string;
}

export interface FeatureCard {
  id: number;
  title: string;
  description: string;
  icon: string;
  page: "dashboard" | "services" | "about" | string;
  featuresList: string[];
}

export interface Stat {
  id: number;
  value: string;
  label: string;
}

export interface SiteSettings {
  [key: string]: string;
}

// ---------- Запити ----------

interface StrapiEntry {
  id: number;
  [field: string]: unknown;
}

class NotFoundError extends Error {}

async function cmsFetch<T>(path: string, params: Record<string, string>): Promise<T> {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${CMS_URL}/api${path}?${query}`, { headers: { Accept: "application/json" } });
  if (res.status === 404) throw new NotFoundError(`CMS: ${path} не знайдено`);
  if (!res.ok) throw new Error(`CMS API error ${res.status} on ${path}`);
  const body = (await res.json()) as { data: T };
  return body.data;
}

const text = (entry: StrapiEntry, field: string): string => {
  const value = entry[field];
  return typeof value === "string" ? value : "";
};

const lines = (value: string): string[] =>
  value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

/** Список записів мовою lang, відсортований за полем «order»; порожньо англійською → українська версія. */
async function list(path: string, lang: Lang, filters: Record<string, string> = {}): Promise<StrapiEntry[]> {
  const params = (locale: Lang) => ({ locale, sort: "order:asc", "pagination[pageSize]": "100", ...filters });
  const entries = await cmsFetch<StrapiEntry[]>(path, params(lang));
  if (entries.length > 0 || lang === "uk") return entries;
  return cmsFetch<StrapiEntry[]>(path, params("uk"));
}

// ---------- Публічні функції для компонентів ----------

export async function getSiteSettings(lang: Lang = "uk"): Promise<SiteSettings> {
  let entry: StrapiEntry;
  try {
    entry = await cmsFetch<StrapiEntry>("/site-setting", { locale: lang });
  } catch (err) {
    if (!(err instanceof NotFoundError) || lang === "uk") throw err;
    entry = await cmsFetch<StrapiEntry>("/site-setting", { locale: "uk" });
  }
  const result: SiteSettings = {};
  for (const [key, value] of Object.entries(entry)) {
    if (typeof value === "string") result[key] = value;
  }
  return result;
}

export async function getFeatureCards(page?: "dashboard" | "services" | "about", lang: Lang = "uk"): Promise<FeatureCard[]> {
  const entries = await list("/features", lang, page ? { "filters[page][$eq]": page } : {});
  return entries.map((e) => ({
    id: e.id,
    title: text(e, "title"),
    description: text(e, "description"),
    icon: text(e, "icon") || "grid",
    page: text(e, "page") || "services",
    featuresList: lines(text(e, "features_list")),
  }));
}

export async function getStats(lang: Lang = "uk"): Promise<Stat[]> {
  const entries = await list("/stats", lang);
  return entries.map((e) => ({ id: e.id, value: text(e, "value"), label: text(e, "label") }));
}

export async function getFaqs(lang: Lang = "uk"): Promise<FaqItem[]> {
  const entries = await list("/faqs", lang);
  return entries.map((e) => ({ id: e.id, question: text(e, "question"), answer: text(e, "answer") }));
}

export async function getTeam(lang: Lang = "uk"): Promise<TeamMember[]> {
  const entries = await list("/team-members", lang);
  return entries.map((e) => ({ id: e.id, name: text(e, "name"), role: text(e, "role"), color: text(e, "color") || "#8A5A2B" }));
}

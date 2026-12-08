import { photoSlug, type Photo } from "./gallery";
import importedMedia from "./studio-media.json";
import importedPosts from "./studio-posts.json";
import priceRows from "./studio-price.json";
import { studioLinks } from "./navigation";
import { servicePages } from "./service-pages";
import { works } from "./studio";

export type PostKind = "articles" | "news" | "offers";
export type StudioPost = { path: string; title: string; type: PostKind; date?: string };

const media: { photos: Photo[]; covers: Record<string, string> } = importedMedia;
export const posts = importedPosts as StudioPost[];
export const priceList = priceRows as [string, string][];
export const archiveKinds: Record<PostKind, { path: string; title: string; description: string }> = {
  articles: { path: studioLinks.articles, title: "Статьи", description: "Материалы студии о стиле, эскизах, стоимости тату и выборе мастера." },
  news: { path: studioLinks.news, title: "Новости", description: "Что происходит в студии и где можно увидеть команду «Синдиката»." },
  offers: { path: studioLinks.offers, title: "Акции и сертификаты", description: "Предложения из архива студии. Актуальные условия и наличие сертификатов уточняйте у администратора." },
};

export function coverFor(post: StudioPost) {
  return media.covers[post.path];
}

export function photosFor(group: string) {
  if (!media.photos.length && group === "portfolio") return works.map((work) => ({ ...work, groups: ["portfolio"] }));
  return media.photos.filter((photo) => {
    if (photo.groups.includes(group)) return true;
    if (!photo.groups.includes("portfolio")) return false;
    return (group === "arm" && /ру[кч]|предплеч|кисти|запясть|плече/i.test(photo.title))
      || (group === "leg" && /ног[аеу]|бедр|голен/i.test(photo.title))
      || (group === "back" && /спин|лопатк/i.test(photo.title));
  });
}

export function findPhoto(slug: string): Photo | undefined {
  return media.photos.find((photo) => photoSlug(photo) === slug);
}

export function searchStudio(query: string) {
  const clean = (value: string) => value.toLocaleLowerCase("ru").replace(/ё/g, "е");
  const words = clean(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const entries = [
    { href: studioLinks.portfolio, title: "Портфолио студии", label: "Работы", text: "фото татуировки каталог работы" },
    { href: studioLinks.services, title: "Услуги студии", label: "Услуги", text: "тату пирсинг перекрытие хна удаление" },
    { href: studioLinks.price, title: "Цены", label: "Прайс", text: priceList.map(([title]) => title).join(" ") },
    { href: studioLinks.artists, title: "Мастера", label: "Команда", text: "Максим Крючков Дарья художник пирсинг" },
    { href: studioLinks.calculator, title: "Оценка стоимости татуировки", label: "Калькулятор", text: "расчет калькулятор цена тату" },
    { href: studioLinks.booking, title: "Запись в студию", label: "Запись", text: "календарь расписание дата записаться" },
    { href: studioLinks.contacts, title: "Как нас найти", label: "Контакты", text: "адрес телефон почта Металлургов Красноярск" },
    { href: studioLinks.reviews, title: "Отзывы клиентов", label: "Отзывы", text: "клиенты Яндекс фламп" },
    { href: studioLinks.sketches, title: "Эскизы татуировок", label: "Эскизы", text: "рисунки иллюстрации для тату" },
    { href: studioLinks.products, title: "Украшения для пирсинга", label: "Каталог", text: "пирсы кластеры каффы серьги магазин" },
    { href: studioLinks.events, title: "Наши мероприятия", label: "Фотоальбом", text: "события турнир выставка" },
    { href: studioLinks.television, title: "Студия на ТВК", label: "Видео", text: "телевидение репортаж шоу" },
    { href: studioLinks.about, title: "О студии «Синдикат»", label: "Студия", text: "об истории тату студии" },
    { href: studioLinks.jobs, title: "Вакансии", label: "Команда", text: "работа мастер аренда" },
    ...servicePages.map((page) => ({ href: page.path, title: page.title, label: "Услуга", text: page.description })),
    ...posts.map((post) => ({ href: post.path, title: post.title, label: archiveKinds[post.type].title, text: "" })),
    ...media.photos.filter((photo) => photo.groups.some((group) => !["articles", "offers", "news", "about"].includes(group))).map((photo) => ({ href: "/portfolio-item/" + photoSlug(photo), title: photo.title, label: "Фото", text: "" })),
  ];

  return entries.map((item) => {
    const title = clean(item.title);
    const searchable = title + " " + clean(item.label + " " + item.text);
    const score = words.every((word) => searchable.includes(word))
      ? words.filter((word) => title.includes(word)).length * 2 + (item.label === "Фото" ? 0 : 1)
      : -1;
    return { ...item, score };
  }).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score);
}

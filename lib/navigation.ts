export const studioLinks = {
  portfolio: "/tattoos",
  services: "/services",
  artists: "/nashi-mastera",
  reviews: "/otzyvy",
  price: "/price",
  contacts: "/contact",
  booking: "/zapis",
  calculator: "/kalkulyator",
  about: "/o-studii",
  events: "/nashi-meropriyatiya",
  television: "/my-na-tvk",
  offers: "/akcii",
  articles: "/stati",
  news: "/novosti",
  sketches: "/eskizy-tatuirovok",
  products: "/category/tatu-magazin/tovary-dlya-pirsinga",
  privacy: "/politika-konfidencialnosti-personalnyx-dannyx",
  jobs: "/vakansii",
  search: "/search",
} as const;

export const navLinks = [
  [studioLinks.portfolio, "Работы"], [studioLinks.services, "Услуги"],
  [studioLinks.artists, "Мастера"], [studioLinks.reviews, "Отзывы"], [studioLinks.contacts, "Контакты"],
] as const;

export const additionalLinks = [
  [studioLinks.price, "Цены"], [studioLinks.calculator, "Оценка стоимости"], [studioLinks.about, "О студии"],
  [studioLinks.offers, "Акции"], [studioLinks.sketches, "Эскизы"], [studioLinks.products, "Украшения"],
  [studioLinks.articles, "Статьи"], [studioLinks.news, "Новости"], [studioLinks.events, "Мероприятия"],
  [studioLinks.television, "Мы на ТВК"], [studioLinks.jobs, "Вакансии"],
] as const;

export function bookingLink(service?: string) {
  return service ? studioLinks.booking + "?service=" + encodeURIComponent(service) : studioLinks.booking;
}

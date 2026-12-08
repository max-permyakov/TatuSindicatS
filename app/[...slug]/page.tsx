import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  AboutPage, ArchivePage, ArtistsPage, BookingPage, CollectionPage, ContactsPage, EstimatePage, JobsPage,
  PhotoPage, PortfolioPage, PostPage, PricePage, PrivacyPage, ReviewsPage, SearchPage, ServicePageView,
  ServicesPage, TvPage,
} from "../../components/studio-pages";
import { archiveKinds, findPhoto, posts, type PostKind } from "../../lib/content";
import { studioLinks } from "../../lib/navigation";
import { servicePages } from "../../lib/service-pages";
import { artists } from "../../lib/studio";

type Params = Promise<{ slug: string[] }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

const albums = {
  [studioLinks.events]: { title: "Наши мероприятия", description: "Фотографии с городских событий, встреч и спортивных мероприятий с участием студии.", group: "events", label: "Фотоальбом" },
  [studioLinks.sketches]: { title: "Эскизы татуировок", description: "Подборка рисунков мастеров. Если вам понравилась идея, обсудите её с мастером на консультации.", group: "sketches", label: "Рисунки студии" },
  [studioLinks.products]: { title: "Украшения для пирсинга", description: "Пирсы, кластеры и каффы из каталога студии. Подбор украшения и наличие уточняйте у мастера.", group: "products", label: "Каталог украшений" },
};

const labels: Record<string, string> = {
  [studioLinks.portfolio]: "Портфолио", [studioLinks.services]: "Услуги", [studioLinks.artists]: "Мастера",
  [studioLinks.reviews]: "Отзывы", [studioLinks.contacts]: "Контакты", [studioLinks.price]: "Цены",
  [studioLinks.booking]: "Онлайн-запись", [studioLinks.calculator]: "Оценка стоимости тату",
  [studioLinks.about]: "О студии", [studioLinks.jobs]: "Вакансии", [studioLinks.television]: "Студия на ТВК",
  [studioLinks.privacy]: "Обработка персональных данных", [studioLinks.search]: "Поиск по сайту",
};

const aliases: Record<string, string> = {
  "/kalkulyator-rascheta-stoimosti-tatuirovki": studioLinks.calculator,
  "/category/stati": studioLinks.articles,
  "/category/akcii": studioLinks.offers,
  "/category/novosti": studioLinks.news,
  "/category/tatu-magazin": studioLinks.products,
  "/author/seoxyzqw": studioLinks.articles,
};

function pathFor(slug: string[]) {
  return "/" + slug.join("/").trimEnd().replace(/\/+$/, "");
}

function listPage(input: string | string[] | undefined) {
  return typeof input === "string" && /^\d{1,4}$/.test(input) ? Math.max(1, Number(input)) : 1;
}

function archiveByPath(path: string) {
  return (Object.keys(archiveKinds) as PostKind[]).find((type) => archiveKinds[type].path === path);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const path = pathFor(slug);
  const post = posts.find((item) => item.path === path);
  const service = servicePages.find((item) => item.path === path);
  const archive = archiveByPath(path);
  const album = albums[path as keyof typeof albums];
  const photo = slug[0] === "portfolio-item" && slug.length === 2 ? findPhoto(slug[1]) : undefined;
  const artist = slug[0] === "nashi-mastera" && slug.length === 2 ? artists.find((person) => person.id === slug[1]) : undefined;
  return {
    title: post?.title ?? service?.title ?? photo?.title ?? artist?.name ?? album?.title
      ?? (archive ? archiveKinds[archive].title : labels[path] ?? "Страница студии"),
    ...(service || album ? { description: service?.description ?? album?.description } : {}),
    ...(path === studioLinks.search ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function StudioRoute({ params, searchParams }: { params: Params; searchParams: Search }) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const path = pathFor(slug);
  if (aliases[path]) redirect(aliases[path] + (search.page ? "?page=" + listPage(search.page) : ""));
  const legacyPage = path.match(/^\/(?:category\/)?(stati|akcii|novosti)\/page\/(\d{1,4})$/);
  if (legacyPage) redirect("/" + legacyPage[1] + "?page=" + listPage(legacyPage[2]));

  const album = albums[path as keyof typeof albums];
  if (album) return <CollectionPage {...album} />;
  const archive = archiveByPath(path);
  if (archive) return <ArchivePage type={archive} page={listPage(search.page)} />;
  const service = servicePages.find((page) => page.path === path);
  if (service) return <ServicePageView page={service} />;
  const post = posts.find((item) => item.path === path);
  if (post) return <PostPage post={post} />;
  if (slug[0] === "portfolio-item" && slug.length === 2) {
    const photo = findPhoto(slug[1]);
    if (photo) return <PhotoPage photo={photo} />;
  }
  if (slug[0] === "nashi-mastera" && slug.length === 2) {
    const artist = artists.find((person) => person.id === slug[1]);
    if (artist) return <ArtistsPage artist={artist} />;
  }

  switch (path) {
    case studioLinks.portfolio: return <PortfolioPage />;
    case studioLinks.services: return <ServicesPage />;
    case studioLinks.artists: return <ArtistsPage />;
    case studioLinks.reviews: return <ReviewsPage />;
    case studioLinks.price: return <PricePage />;
    case studioLinks.contacts: return <ContactsPage />;
    case studioLinks.booking: return <BookingPage />;
    case studioLinks.calculator: return <EstimatePage />;
    case studioLinks.about: return <AboutPage />;
    case studioLinks.jobs: return <JobsPage />;
    case studioLinks.television: return <TvPage />;
    case studioLinks.privacy: return <PrivacyPage />;
    case studioLinks.search: return <SearchPage query={typeof search.q === "string" ? search.q.trim().slice(0, 120) : ""} page={listPage(search.page)} />;
    default: notFound();
  }
}

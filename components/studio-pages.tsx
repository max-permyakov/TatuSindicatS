import { photoSlug, studioPhotoLikes, type Photo } from "../lib/gallery";
import { PhotoLike } from "./photo-like";
import { StudioQuiz } from "./studio-quiz";
import type { ReactNode } from "react";
import { CalendarDays, Clock3, MapPin, MessageCircle, Phone, Search, Sparkles } from "lucide-react";
import { ArchiveGallery } from "./archive-gallery";
import { Booking } from "./studio-booking";
import { PublishedReviews } from "./published-reviews";
import { RequestForm } from "./request-form";
import { archiveKinds, coverFor, photosFor, posts, priceList, searchStudio, type PostKind, type StudioPost } from "../lib/content";
import { paragraphsFor } from "../lib/editorial-text";
import { bookingLink, studioLinks } from "../lib/navigation";
import { categoryPaths, treatmentPaths, type ServicePage } from "../lib/service-pages";
import { artists, faqs, flamp, maps, phone, reviews, vk } from "../lib/studio";

type LinkItem = readonly [string, string];

export function StudioPage({ title, description, label, parent, children }: {
  title: string; description?: string; label?: string; parent?: LinkItem; children: ReactNode;
}) {
  return <main id="main" className="studio-page">
    <div className="page-lead">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <a href="/">Главная</a>
          {parent && <><span aria-hidden="true">/</span><a href={parent[0]}>{parent[1]}</a></>}
          <span aria-hidden="true">/</span><span aria-current="page">{title}</span>
        </nav>
        {label && <p className="eyebrow"><span className="eyebrow-line" /> {label}</p>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
    </div>
    {children}
  </main>;
}

export function LinkChips({ items, label }: { items: readonly LinkItem[]; label: string }) {
  return <nav className="link-chips" aria-label={label}>{items.map(([href, text]) => <a key={href} href={href}>{text}</a>)}</nav>;
}

function ActionBar({ items }: { items: readonly LinkItem[] }) {
  return <div className="button-row page-actions">{items.map(([href, text], index) =>
    <a key={href} className={"button " + (index === 0 ? "button-primary" : "button-outline")} href={href}>{text}</a>
  )}</div>;
}

const categoryLinks: LinkItem[] = categoryPaths.map((page) => [page.path, page.title]);
const treatmentLinks: LinkItem[] = treatmentPaths.map((page) => [page.path, page.title]);

export function PortfolioPage() {
  return <StudioPage title="Портфолио" label="Работы студии" description="Татуировки и пирсинг из архива «Синдиката». Найдите идею по сюжету или месту нанесения.">
    <section className="container page-body">
      <LinkChips label="Подборки работ" items={[...categoryLinks, [studioLinks.sketches, "Эскизы"]]} />
      <ArchiveGallery photos={photosFor("portfolio")} portfolio />
    </section>
  </StudioPage>;
}

export function ServicesPage() {
  return <StudioPage title="Услуги" label="Тату и пирсинг" description="Выберите направление или начните с бесплатной консультации.">
    <section className="container page-body">
      <div className="page-card-grid">
        {treatmentPaths.map((page) => <a className="page-card" key={page.path} href={page.path}>
          <h2>{page.title}</h2><p>{page.description}</p><span className="text-link">Подробнее</span>
        </a>)}
      </div>
      <LinkChips label="Татуировки по месту нанесения" items={categoryLinks} />
      <ActionBar items={[[studioLinks.price, "Смотреть цены"], [studioLinks.calculator, "Запросить оценку"], [studioLinks.booking, "Записаться"]]} />
    </section>
  </StudioPage>;
}

export function ServicePageView({ page }: { page: ServicePage }) {
  const parent: LinkItem = page.service === "tattoo" ? [studioLinks.portfolio, "Портфолио"] : [studioLinks.services, "Услуги"];
  return <StudioPage title={page.title} description={page.description} parent={parent}>
    <section className="container page-body">
      <div className="page-card-grid">
        {page.notes.map((note) => <article className="page-card" key={note.title}><h2>{note.title}</h2><p>{note.text}</p></article>)}
      </div>
      <ActionBar items={[[bookingLink(page.service), "Записаться"], [studioLinks.price, "Цены"], [
        page.service === "piercing" ? studioLinks.products : studioLinks.calculator,
        page.service === "piercing" ? "Украшения" : "Оценка стоимости",
      ]]} />
      {page.gallery && <div className="gallery-section"><h2>Примеры работ</h2><ArchiveGallery photos={photosFor(page.gallery)} /></div>}
      {page.service === "piercing" && <div className="button-row page-actions">
        <a className="text-link" href="https://www.youtube.com/watch?v=iCX__yAmPag" target="_blank" rel="noreferrer">Видео о пирсинге на YouTube</a>
        <a className="text-link" href="https://www.youtube.com/watch?v=PkXQMPHRDhI" target="_blank" rel="noreferrer">Видео о работе мастера на YouTube</a>
      </div>}
      <LinkChips label="Разделы студии" items={page.service === "tattoo" ? categoryLinks : treatmentLinks} />
    </section>
  </StudioPage>;
}

export function PricePage() {
  const boundary = priceList.findIndex(([title]) => title === "Пирсинг");
  return <StudioPage title="Услуги и цены" label="Прайс" description="Стоимость указана от минимальной цены позиции. Точный расчёт зависит от выбранной работы.">
    <section className="section paper directory-paper"><div className="container price-columns">
      <PriceTable title="Тату и коррекция" rows={priceList.slice(0, boundary === -1 ? undefined : boundary)} />
      {boundary >= 0 && <PriceTable title="Пирсинг и украшения" rows={priceList.slice(boundary)} />}
      <div className="page-actions button-row"><a href={studioLinks.calculator} className="button button-primary">Запросить оценку</a>
        <a href={studioLinks.booking} className="button button-paper">Записаться</a></div>
    </div></section>
  </StudioPage>;
}

function PriceTable({ title, rows }: { title: string; rows: [string, string][] }) {
  return <table className="price-table"><caption>{title}</caption>
    <thead><tr><th scope="col">Услуга</th><th scope="col">Стоимость</th></tr></thead>
    <tbody>{rows.map(([name, value]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>)}</tbody>
  </table>;
}

export function ArtistsPage({ artist }: { artist?: (typeof artists)[number] }) {
  const people = artist ? [artist] : artists;
  return <StudioPage title={artist?.name ?? "Мастера"} label={artist?.role ?? "Команда студии"}
    parent={artist && [studioLinks.artists, "Мастера"]} description={artist?.description}>
    <section className="container page-body">
      {artist ? <div className="photo-layout">
        <img src={artist.image} alt={artist.name} width="654" height="486" />
        <div><h2>{artist.role}</h2><p>{artist.description}</p><ActionBar items={[
          [bookingLink(artist.service), "Записаться к мастеру"],
          [artist.service === "piercing" ? "/pirsing" : studioLinks.portfolio, "Примеры работ"],
        ]} /></div>
      </div> : <div className="artist-grid directory-artists">
        {people.map((person) => <article key={person.id} className="artist-card">
          <a className={"artist-photo artist-photo--" + person.id} href={studioLinks.artists + "/" + person.id}>
            <img src={person.image} alt={person.name} width="654" height="486" />
          </a>
          <div className="artist-caption"><p className="eyebrow">{person.role}</p><h3>{person.name}</h3>
            <p>{person.description}</p><div className="button-row">
              <a className="text-link" href={studioLinks.artists + "/" + person.id}>Профиль мастера</a>
              <a className="text-link" href={bookingLink(person.service)}>Записаться</a>
            </div>
          </div>
        </article>)}
      </div>}
    </section>
  </StudioPage>;
}

export function ReviewsPage() {
  const imported = [...reviews,
    { name: "Кристина", date: "4 декабря 2023", summary: "Много лет ходит к Максиму и ценит его профессионализм. Доверяет ему выбор и исполнение татуировки." },
    { name: "Сергей", date: "26 октября 2023", summary: "Поблагодарил Максима за очередную работу и порекомендовал мастера другим клиентам." },
  ];
  return <StudioPage title="Отзывы" label="Опыт клиентов" description="Отзывы посетителей «Синдиката» и форма, чтобы поделиться своим опытом.">
    <section className="section paper directory-paper"><div className="container">
      <div className="heading-row"><h2>Отзывы о студии</h2><a className="award" href={maps} target="_blank" rel="noreferrer"><Sparkles size={20} /> Хорошее место · Яндекс 2026</a></div>
      <PublishedReviews />
      <div className="review-grid">{imported.map((review) => <article key={review.name} className="review-card">
        <MessageCircle size={23} aria-hidden="true" /><p>{review.summary}</p>
        <footer><strong>{review.name}</strong><span>{review.date}</span></footer>
      </article>)}</div>
      <div className="review-links">
        <a className="text-link" href={flamp} target="_blank" rel="noreferrer">Отзывы на Флампе</a>
        <a className="text-link" href={maps + "reviews/"} target="_blank" rel="noreferrer">Отзывы на Яндекс Картах</a>
      </div>
    </div></section>
    <section id="leave-review" className="container page-body split-heading">
      <div><h2>Оставить отзыв</h2><p>Отзывы появляются на странице после проверки студией.</p></div>
      <div className="booking-card"><RequestForm kind="review" /></div>
    </section>
  </StudioPage>;
}

export function BookingPage() {
  return <StudioPage title="Запись в студию" label="Онлайн-запись" description="Выберите услугу, дату и время по Красноярску. Администратор подтвердит запись после получения заявки.">
    <section className="container page-body booking-grid">
      <div className="page-aside"><h2>Перед записью</h2>
        <p>Если нужной даты нет в расписании, предложите удобный день. Для первого визита можно выбрать бесплатную консультацию.</p>
        <a className="text-link" href={phone.href}><Phone size={17} /> {phone.label}</a>
        <LinkChips items={[[studioLinks.price, "Цены"], [studioLinks.contacts, "Как нас найти"]]} label="К визиту" />
      </div>
      <Booking />
    </section>
  </StudioPage>;
}

export function EstimatePage() {
  return <StudioPage title="Оценка стоимости тату" label="Калькулятор" description="Заполните параметры работы. Мастер свяжется с вами и оценит стоимость по вашей идее.">
    <section className="container page-body booking-grid">
      <div className="page-aside"><h2>Что влияет на цену</h2><p>На расчёт влияют размер, место, цвет, детализация и количество сеансов. Если у вас есть референс, опишите его и укажите удобный способ связи.</p>
        <LinkChips items={[[studioLinks.price, "Прайс студии"], [studioLinks.sketches, "Посмотреть эскизы"]]} label="Полезные разделы" />
      </div>
      <div className="booking-card"><RequestForm kind="estimate" /></div>
    </section>
  </StudioPage>;
}

export function ContactsPage() {
  return <StudioPage title="Контакты" label="Как нас найти" description="Красноярск, проспект Металлургов, 8А. ТЦ «Аквариум», 3 этаж, помещение 18.">
    <section className="container page-body">
      <div className="contact-grid">
        <div>
          <h2>Позвонить или приехать</h2>
          <address className="contact-list">
            <div><Clock3 size={21} /><div><strong>Ежедневно, 9:00–20:00</strong><span>По красноярскому времени</span></div></div>
            <div><Phone size={21} /><div><a href={phone.href}>{phone.label}</a><a href="tel:+73912520888">+7 (391) 252-08-88</a></div></div>
            <div><MessageCircle size={21} /><div><a href="mailto:2520888.s@gmail.com">2520888.s@gmail.com</a><a href={vk} target="_blank" rel="noreferrer">ВКонтакте</a></div></div>
          </address>
          <a className="button button-primary" href={maps} target="_blank" rel="noreferrer">Построить маршрут</a>
        </div>
        <a href={maps} className="contact-map" target="_blank" rel="noreferrer">
          <img src="/media/map.webp" alt="Карта проезда к тату-студии «Синдикат»" width="880" height="420" />
          <span><MapPin size={17} /> Открыть на карте</span>
        </a>
      </div>
      <div className="section-divider booking-grid" id="contact-form">
        <div className="page-aside"><h2>Написать нам</h2><p>Оставьте почту, чтобы администратор мог ответить.</p></div>
        <div className="booking-card"><RequestForm kind="contact" /></div>
      </div>
    </section>
  </StudioPage>;
}

export function CollectionPage({ title, description, group, label }: { title: string; description: string; group: string; label: string }) {
  return <StudioPage title={title} description={description} label={label}>
    <section className="container page-body">
      {group === "products" && <LinkChips label="Украшения и услуги" items={[[studioLinks.price, "Цены"], ["/pirsing", "Пирсинг"], [studioLinks.contacts, "Уточнить наличие"]]} />}
      <ArchiveGallery photos={photosFor(group)} />
      {group === "sketches" && <ActionBar items={[[studioLinks.calculator, "Обсудить эскиз"], [studioLinks.portfolio, "Посмотреть работы"]]} />}
    </section>
  </StudioPage>;
}

export function PhotoPage({ photo }: { photo: Photo }) {
  const group = photo.groups;
  const parent: LinkItem = group.includes("events") ? [studioLinks.events, "Мероприятия"]
    : group.includes("sketches") ? [studioLinks.sketches, "Эскизы"]
    : group.includes("products") ? [studioLinks.products, "Украшения"] : [studioLinks.portfolio, "Портфолио"];
  return <StudioPage title={photo.title} parent={parent}>
    <section className="container page-body photo-layout">
      <img className="record-photo" src={"/media/" + photo.image + ".webp"} alt={photo.title} />
      <div><h2>{parent[1]}</h2><p>Фото из архива студии «Синдикат».</p><PhotoLike slug={photoSlug(photo)} initial={studioPhotoLikes(photo)} />
        <ActionBar items={[[parent[0], "Смотреть все фото"], [group.includes("products") ? studioLinks.contacts : bookingLink(photo.style === "piercing" ? "piercing" : "tattoo"),
          group.includes("products") ? "Уточнить наличие" : "Записаться"]]} />
        {group.includes("events") && <a className="text-link" href={studioLinks.news}>Новости студии</a>}
      </div>
    </section>
  </StudioPage>;
}

function Video({ video, title }: { video: string; title: string }) {
  return <figure className="studio-video">
    <iframe src={"https://www.youtube-nocookie.com/embed/" + video} title={title} loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
    <figcaption><a className="text-link" href={"https://www.youtube.com/watch?v=" + video} target="_blank" rel="noreferrer">Смотреть на YouTube</a></figcaption>
  </figure>;
}

export function TvPage() {
  return <StudioPage title="Синдикат на ТВК" label="Репортаж" description="Видеосюжет о студии «Синдикат».">
    <section className="container page-body"><Video video="xaqNlU-_d-w" title="Синдикат на ТВК" />
      <ActionBar items={[[studioLinks.events, "Фото с мероприятий"], [studioLinks.about, "О студии"]]} />
    </section>
  </StudioPage>;
}

export function AboutPage() {
  return <StudioPage title="О студии" label="Синдикат" description="Тату-студия на проспекте Металлургов в Красноярске. Художественные татуировки, пирсинг и работа с существующими тату.">
    <section className="container page-body">
      <div className="photo-layout"><img src="/media/hero.webp" alt="Мастер во время сеанса татуировки" />
        <div className="page-aside"><h2>Как мы работаем</h2>
          <p>Первая встреча — консультация. Обсуждаем идею и бюджет, подбираем мастера, утверждаем рисунок и планируем сеанс.</p>
          <p>В студии работают с разными техниками и готовят индивидуальные эскизы. Посмотреть стиль каждого мастера можно в портфолио.</p>
          <ActionBar items={[[studioLinks.artists, "Мастера"], [studioLinks.jobs, "Вакансии"], [studioLinks.television, "Мы на ТВК"]]} />
        </div>
      </div>
      <div className="section-divider"><h2>Перед визитом</h2><div className="page-card-grid">
        {faqs.map((faq) => <details className="page-card" key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
      </div></div>
    </section>
  </StudioPage>;
}

export function JobsPage() {
  return <StudioPage title="Вакансии" label="Команда" parent={[studioLinks.about, "О студии"]}
    description="Студия рассматривает мастеров художественной татуировки.">
    <section className="container page-body prose">
      <h2>Тату-мастер</h2>
      <p>Студия публиковала два формата сотрудничества: аренда оборудованного места и работа в команде. Опыт работы и художественное образование будут плюсом.</p>
      <p>Пришлите портфолио и коротко расскажите о своём опыте. Открытые позиции, график и условия уточняйте у студии.</p>
      <ActionBar items={[[studioLinks.contacts + "#contact-form", "Написать в студию"], [phone.href, "Позвонить"]]} />
    </section>
  </StudioPage>;
}

export function PrivacyPage() {
  return <StudioPage title="Обработка персональных данных" description="Какие сведения получает студия, когда вы отправляете форму.">
    <section className="container page-body prose">
      <h2>Данные в формах</h2>
      <p>Для заявки на сеанс или оценку стоимости сохраняются имя, телефон, выбранные параметры и комментарий. В форме обратной связи сохраняются имя, электронная почта и сообщение. Для отзыва сохраняются имя, оценка и текст.</p>
      <h2>Зачем они нужны</h2>
      <p>Администратор использует эти сведения, чтобы ответить на сообщение, уточнить стоимость или подтвердить запись. После проверки студия может опубликовать имя автора, оценку и текст отзыва.</p>
      <h2>Как связаться со студией</h2>
      <p>Уточнить, какие сведения были сохранены, попросить их изменить или удалить можно через <a className="text-link" href={studioLinks.contacts}>контакты студии</a>.</p>
      <h2>Отметки фотографий</h2>
      <p>Для отметок «Нравится» используется случайный идентификатор браузера. Он позволяет учитывать одну отметку на фотографию.</p>
      <h2>Переход в другой сервис</h2>
      <p>Если вы открываете карту, социальную сеть или мессенджер, данные о переходе и дальнейшие действия обрабатываются этим сервисом.</p>
    </section>
  </StudioPage>;
}

const archiveSize = 4;
const searchSize = 18;

export function ArchivePage({ type, page }: { type: PostKind; page: number }) {
  const archive = archiveKinds[type];
  const matching = posts.filter((post) => post.type === type || (type === "news" && post.path.endsWith("/podarochnye-sertifikaty")));
  const max = Math.max(1, Math.ceil(matching.length / archiveSize));
  const current = Math.min(max, Math.max(1, page));
  const visible = matching.slice((current - 1) * archiveSize, current * archiveSize);
  return <StudioPage title={archive.title} description={archive.description} label="Журнал студии">
    <section className="container page-body">
      <LinkChips label="Разделы журнала" items={Object.values(archiveKinds).map((item) => [item.path, item.title])} />
      <div className="page-card-grid post-grid">{visible.map((post) => <PostCard key={post.path} post={post} />)}</div>
      <Pagination page={current} max={max} url={(next) => archive.path + (next === 1 ? "" : "?page=" + next)} />
    </section>
  </StudioPage>;
}

function PostCard({ post }: { post: StudioPost }) {
  const cover = coverFor(post);
  return <article className="page-card post-card">
    {cover && <a href={post.path} className="post-cover" aria-hidden="true" tabIndex={-1}>
      <img src={"/media/" + cover + ".webp"} alt="" width="780" height="390" loading="lazy" />
    </a>}
    {post.date && <p className="eyebrow post-date"><CalendarDays size={15} /> {post.date}</p>}
    <h2><a href={post.path}>{post.title}</a></h2>
    <a className="text-link" href={post.path} aria-label={"Читать: " + post.title}>Читать</a>
  </article>;
}

export function PostPage({ post }: { post: StudioPost }) {
  const archive = archiveKinds[post.type];
  const cover = coverFor(post);
  const paragraphs = paragraphsFor(post.path);
  return <StudioPage title={post.title} label={post.date} parent={[archive.path, archive.title]}>
    <article className="container page-body prose">
      {cover && <img className="article-cover" src={"/media/" + cover + ".webp"} alt="" />}
      {paragraphs.map((text) => <p key={text}>{text}</p>)}
      {post.path.endsWith("/kakaya-tatuirovka-mne-podojdet-test") && <StudioQuiz />}
      {post.path.includes("/mozhno-li-sdavat-krov") && <a className="text-link" href="https://www.bloodfmba.ru/protivopokazanie/important" target="_blank" rel="noreferrer">Информация Центра крови ФМБА</a>}
      {post.path.includes("/kak-sdelat-tatu-v-domashnix-usloviyax") && <a className="text-link" href="https://www.fda.gov/consumers/consumer-updates/think-you-ink-tattoo-safety" target="_blank" rel="noreferrer">Безопасность татуировок по данным FDA</a>}
      <ActionBar items={[[post.type === "offers" ? studioLinks.contacts : studioLinks.booking,
        post.type === "offers" ? "Уточнить условия" : "Записаться на консультацию"], [archive.path, archive.title]]} />
    </article>
  </StudioPage>;
}

function Pagination({ page, max, url }: { page: number; max: number; url: (value: number) => string }) {
  if (max < 2) return null;
  const pages = Array.from({ length: max }, (_, index) => index + 1).filter((value) => max <= 8 || Math.abs(value - page) <= 2 || value === 1 || value === max);
  return <nav aria-label="Страницы результатов" className="pagination">
    {page > 1 && <a href={url(page - 1)}>Назад</a>}
    {pages.map((value) => <a key={value} href={url(value)} aria-current={page === value ? "page" : undefined} aria-label={"Страница " + value}>{value}</a>)}
    {page < max && <a href={url(page + 1)}>Дальше</a>}
  </nav>;
}

export function SearchPage({ query, page }: { query: string; page: number }) {
  const result = searchStudio(query);
  const max = Math.max(1, Math.ceil(result.length / searchSize));
  const current = Math.min(page, max);
  return <StudioPage title="Поиск по сайту" description="Найдите работу, услугу, мастера или статью.">
    <section className="container page-body search-body">
      <form className="search-form" method="get" action={studioLinks.search}>
        <label className="field"><span>Что ищете?</span><input type="search" defaultValue={query} name="q" maxLength={120} required /></label>
        <button className="button button-primary" type="submit"><Search size={18} /> Найти</button>
      </form>
      {query && <div className="search-results">
        <p className="search-count">{result.length ? "Результатов: " + result.length : "По запросу ничего не нашлось."}</p>
        {result.slice((current - 1) * searchSize, current * searchSize).map((item) => <article key={item.href}>
          <p className="eyebrow">{item.label}</p><h2><a href={item.href}>{item.title}</a></h2>
        </article>)}
        <Pagination page={current} max={max} url={(value) => studioLinks.search + "?" + new URLSearchParams({ q: query, page: String(value) })} />
      </div>}
    </section>
  </StudioPage>;
}

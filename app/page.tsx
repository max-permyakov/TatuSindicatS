import { redirect } from "next/navigation";
import { CalendarDays, Clock3, MapPin, MessageCircle, Phone, Plus, Sparkles } from "lucide-react";
import { Booking } from "../components/studio-booking";
import { StudioGallery } from "../components/studio-gallery";
import { bookingLink, studioLinks } from "../lib/navigation";
import { artists, faqs, flamp, maps, phone, reviews, services, vk } from "../lib/studio";

export default async function Home({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  if (typeof s === "string" && s.trim()) redirect(studioLinks.search + "?q=" + encodeURIComponent(s.trim().slice(0, 120)));
  return (
    <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-picture"><img src="/media/hero.webp" alt="" fetchPriority="high" width="810" height="1080" /></div>
          <div className="container hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> Тату-студия в Красноярске</p>
              <h1 id="hero-title">ТАТУ С<br /><em>ХАРАКТЕРОМ</em></h1>
              <p className="hero-text">Художественная татуировка, пирсинг и перекрытие. Обсудим идею, подберём мастера и создадим эскиз под вас.</p>
              <div className="button-row">
                <a className="button button-primary" href={studioLinks.booking}>Записаться на сеанс</a>
                <a className="button button-ghost" href={studioLinks.portfolio}>Смотреть работы</a>
              </div>
            </div>
            <div className="hero-meta">
              <div><MapPin size={17} /><a href={maps} target="_blank" rel="noreferrer">Красноярск, пр. Металлургов, 8А</a></div>
              <div><Clock3 size={17} /><span>Ежедневно 9:00–20:00</span></div>
              <div><Phone size={17} /><a href={phone.href}>{phone.label}</a></div>
            </div>
          </div>
        </section>

        <section id="portfolio" className="section dark-section">
          <div className="container">
            <p className="eyebrow"><span className="eyebrow-line" /> Портфолио</p>
            <h2>РАБОТЫ СТУДИИ</h2>
            <StudioGallery />
            <a className="text-link section-more" href={studioLinks.portfolio}>Полное портфолио</a>
          </div>
        </section>

        <section id="services" className="section paper">
          <div className="container split-heading">
            <div><p className="eyebrow"><span className="eyebrow-line" /> Прайс</p><h2>УСЛУГИ И ЦЕНЫ</h2>
              <p className="section-intro">Точную стоимость назовём после обсуждения эскиза или выбранной процедуры.</p>
              <a className="text-link" href={studioLinks.price}>Полный прайс студии</a>
            </div>
            <div className="price-list">
              {services.map((service) => (
                <details key={service.id} className="disclosure">
                  <summary><span>{service.title}</span><span className="price">{service.price}</span><Plus size={18} /></summary>
                  <p>{service.description}</p>
                  <a className="text-link" href={bookingLink(service.id)}>Выбрать услугу</a>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="artists" className="section dark-section">
          <div className="container">
            <p className="eyebrow"><span className="eyebrow-line" /> Команда</p><h2>МАСТЕРА</h2>
            <div className="artist-grid">
              {artists.map((artist) => (
                <article className="artist-card" key={artist.id}>
                  <div className={"artist-photo artist-photo--" + artist.id}><img src={artist.image} alt={artist.name} loading="lazy" width="640" height="700" /></div>
                  <div className="artist-caption">
                    <p className="eyebrow">{artist.role}</p>
                    <h3>{artist.name}</h3><p>{artist.description}</p>
                    <a className="text-link" href={bookingLink(artist.service)}>Записаться к мастеру</a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="section paper">
          <div className="container">
            <div className="heading-row">
              <div><p className="eyebrow"><span className="eyebrow-line" /> Опыт клиентов</p><h2>ОТЗЫВЫ</h2></div>
              <a className="award" href={maps} target="_blank" rel="noreferrer"><Sparkles size={21} /> Хорошее место · Яндекс 2026</a>
            </div>
            <div className="review-grid">
              {reviews.map((review) => (
                <article className="review-card" key={review.name}>
                  <MessageCircle size={23} aria-hidden="true" />
                  <p>{review.summary}</p>
                  <footer><strong>{review.name}</strong><span>{review.date}</span></footer>
                </article>
              ))}
            </div>
            <div className="review-links">
              <a className="text-link" href={studioLinks.reviews}>Все отзывы студии</a>
              <a className="text-link" href={flamp} target="_blank" rel="noreferrer">Отзывы на Флампе</a>
              <a className="text-link" href={maps + "reviews/"} target="_blank" rel="noreferrer">Отзывы на Яндекс Картах</a>
            </div>
          </div>
        </section>

        <section id="booking" className="section booking-section">
          <div className="container booking-grid">
            <div className="booking-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> Онлайн-запись</p>
              <h2>ОБСУДИМ<br />ВАШУ ИДЕЮ?</h2>
              <p className="section-intro">Выберите услугу и посмотрите ближайшие окна. Отправьте заявку на сайте или свяжитесь со студией напрямую.</p>
              <a className="text-link" href={phone.href}><Phone size={17} /> {phone.label}</a>
            </div>
            <Booking />
          </div>
        </section>

        <section id="faq" className="section paper">
          <div className="container split-heading">
            <div><p className="eyebrow"><span className="eyebrow-line" /> Перед визитом</p><h2>ЧАСТЫЕ<br />ВОПРОСЫ</h2></div>
            <div className="price-list">
              {faqs.map((faq) => <details key={faq.question} className="disclosure faq-item">
                <summary><span>{faq.question}</span><Plus size={18} /></summary><p>{faq.answer}</p>
              </details>)}
            </div>
          </div>
        </section>

        <section id="contacts" className="section dark-section">
          <div className="container contact-grid">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> Контакты</p><h2>ГДЕ МЫ</h2>
              <address className="contact-list">
                <div><MapPin size={21} /><div><strong>Красноярск, пр. Металлургов, 8А</strong><span>ТЦ «Аквариум», 3 этаж, пом. 18</span></div></div>
                <div><CalendarDays size={21} /><div><strong>Ежедневно, 9:00–20:00</strong><span>По красноярскому времени</span></div></div>
                <div><Phone size={21} /><div><a href={phone.href}>{phone.label}</a><a href="tel:+73912520888">+7 (391) 252-08-88</a></div></div>
              </address>
              <div className="button-row"><a className="button button-primary" href={maps} target="_blank" rel="noreferrer">Построить маршрут</a><a className="button button-outline" href={vk} target="_blank" rel="noreferrer">Группа ВКонтакте</a></div>
            </div>
            <a className="contact-map" href={maps} target="_blank" rel="noreferrer" aria-label="Показать студию на Яндекс Картах">
              <img src="/media/map.webp" alt="Карта проезда к тату-студии «Синдикат»" loading="lazy" width="880" height="420" />
              <span><MapPin size={17} /> Открыть на карте</span>
            </a>
          </div>
        </section>
      </main>
  );
}

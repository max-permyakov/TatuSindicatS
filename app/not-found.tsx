import { studioLinks } from "../lib/navigation";

export default function NotFound() {
  return <main className="container page-body studio-not-found" id="main">
    <h1>Страница не найдена</h1>
    <p>Попробуйте поиск по работам, услугам и статьям студии.</p>
    <div className="button-row page-actions">
      <a href={studioLinks.search} className="button button-primary">Перейти к поиску</a>
      <a href="/" className="button button-outline">На главную</a>
    </div>
  </main>;
}

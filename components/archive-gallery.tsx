"use client";

import { ArrowLeft, ArrowRight, Expand, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { photoSlug, type Photo } from "../lib/gallery";

const filters = [
  ["all", "Все работы"], ["tattoo", "Татуировки"], ["piercing", "Пирсинг"],
] as const;
const batch = 24;

export function ArchiveGallery({ photos, portfolio = false }: { photos: Photo[]; portfolio?: boolean }) {
  const [filter, setFilter] = useState<(typeof filters)[number][0]>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(batch);
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const searchable = (value: string) => value.toLocaleLowerCase("ru").replace(/ё/g, "е");
  const search = searchable(query.trim());
  const shown = photos.filter((photo) => (filter === "all" || (filter === "piercing") === (photo.style === "piercing"))
    && (!search || searchable(photo.title).includes(search)));
  const item = shown[current];
  const modalSrc = "/media/" + item?.image + ".webp";

  function step(offset: number) {
    setCurrent((position) => (position + offset + shown.length) % shown.length);
  }

  return <div className="archive-gallery">
    {portfolio && <div className="archive-toolbar">
      <div className="filter-list" aria-label="Вид работы">{filters.map(([id, label]) =>
        <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setLimit(batch); setCurrent(0); }}>{label}</button>
      )}</div>
      <label className="field archive-search"><span className="visually-hidden">Найти фото в портфолио</span>
        <input type="search" value={query} placeholder="Найти фото" onChange={(event) => {
          setQuery(event.target.value); setLimit(batch); setCurrent(0);
        }} /><Search size={17} aria-hidden="true" />
      </label>
    </div>}
    {!shown.length && <p className="gallery-empty" role="status">{search ? "По вашему запросу ничего не нашлось." : "В этом разделе пока нет фотографий."}</p>}
    <div className="gallery-grid">{shown.slice(0, limit).map((photo, index) => (
      <button className="work-card" type="button" key={photo.image} onClick={() => {
        setCurrent(index);
        dialog.current?.showModal();
      }} aria-label={"Открыть фото: " + photo.title}>
        <span className="work-image">
          <img src={"/media/" + photo.image + ".webp"} alt="" width="620" height="780" loading={index < 4 ? "eager" : "lazy"} />
          <span className="work-expand" aria-hidden="true"><Expand size={16} /></span>
        </span>
        <span className="work-caption"><strong>{photo.title}</strong></span>
      </button>
    ))}</div>
    {limit < shown.length && <button className="button button-outline gallery-more" type="button" onClick={() => setLimit(limit + batch)}>Показать ещё</button>}
    {item && <dialog ref={dialog} className="work-dialog" aria-label="Фотография студии"
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}>
      <div className="work-modal">
        <button type="button" className="icon-button dialog-close" aria-label="Закрыть фотографию" onClick={() => dialog.current?.close()}><X /></button>
        <img src={modalSrc} alt={item.title} />
        <div className="dialog-bar">
          <button type="button" className="icon-button" disabled={shown.length < 2} aria-label="Предыдущая фотография" onClick={() => step(-1)}><ArrowLeft /></button>
          <div aria-live="polite">
            <strong>{item.title}</strong><small>{current + 1} / {shown.length}</small>
            <a className="text-link" href={"/portfolio-item/" + photoSlug(item)}>Страница работы</a>
          </div>
          <button type="button" className="icon-button" disabled={shown.length < 2} aria-label="Следующая фотография" onClick={() => step(1)}><ArrowRight /></button>
        </div>
      </div>
    </dialog>}
  </div>;
}

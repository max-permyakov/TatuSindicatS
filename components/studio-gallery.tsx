"use client";

import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useRef, useState } from "react";
import { categories, works } from "../lib/studio";

const pageSize = 4;

export function StudioGallery() {
  const [filter, setFilter] = useState<(typeof categories)[number]>("Все");
  const [limit, setLimit] = useState(pageSize);
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const filtered = filter === "Все" ? works : works.filter((work) => work.category === filter);
  const work = filtered[current] ?? filtered[0];

  function step(offset: number) {
    setCurrent((position) => (position + offset + filtered.length) % filtered.length);
  }

  return (
    <>
      <div className="filter-list" aria-label="Фильтр работ">
        {categories.map((category) =>
          <button key={category} type="button" aria-pressed={filter === category} onClick={() => {
            setFilter(category);
            setLimit(pageSize);
            setCurrent(0);
          }}>{category}</button>
        )}
      </div>
      <div className="gallery-grid">
        {filtered.slice(0, limit).map((item, index) => (
          <button className="work-card" type="button" key={item.image} onClick={() => {
            setCurrent(index);
            dialog.current?.showModal();
          }} aria-label={"Открыть фото: " + item.title}>
            <span className={"work-image work-image--" + item.image}>
              <img src={"/media/" + item.image + ".webp"} alt="" width="660" height="830" loading="lazy" />
              <span className="work-expand" aria-hidden="true"><Expand size={16} /></span>
            </span>
            <span className="work-caption"><strong>{item.title}</strong><small>{item.category}</small></span>
          </button>
        ))}
      </div>
      {limit < filtered.length && (
        <button type="button" className="button button-outline gallery-more" onClick={() => setLimit(limit + pageSize)}>
          Показать ещё
        </button>
      )}
      <dialog ref={dialog} className="work-dialog" aria-labelledby="work-title"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}>
        <div className="work-modal">
          <button type="button" className="icon-button dialog-close" aria-label="Закрыть фотографию" onClick={() => dialog.current?.close()}><X /></button>
          <img src={"/media/" + work.image + ".webp"} alt={work.title + " — " + work.area.toLowerCase()} />
          <div className="dialog-bar">
            <button type="button" className="icon-button" aria-label="Предыдущая фотография" onClick={() => step(-1)} disabled={filtered.length < 2}><ArrowLeft /></button>
            <div aria-live="polite"><strong id="work-title">{work.title}</strong><small>{current + 1} / {filtered.length}</small></div>
            <button type="button" className="icon-button" aria-label="Следующая фотография" onClick={() => step(1)} disabled={filtered.length < 2}><ArrowRight /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}

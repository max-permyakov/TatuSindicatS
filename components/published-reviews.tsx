"use client";

import { useEffect, useState } from "react";
import type { PublishedReview } from "../lib/submissions";

const dateFormat = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "Asia/Krasnoyarsk" });

export function PublishedReviews() {
  const [state, setState] = useState<{ page: number; reviews: PublishedReview[]; next: boolean }>({ page: 1, reviews: [], next: false });
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(false);

  async function load(page: number, signal?: AbortSignal) {
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/reviews?page=" + page, { cache: "no-store", signal });
      if (!response.ok) throw Error();
      const data = await response.json() as { reviews: PublishedReview[]; next: boolean };
      setState((old) => ({ page, reviews: page === 1 ? data.reviews : [...old.reviews, ...data.reviews], next: data.next }));
    } catch {
      if (!signal?.aborted) setError(true);
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void load(1, controller.signal);
    return () => controller.abort();
  }, []);

  if (state.reviews.length === 0 && !error) return null;
  return <div className="published-reviews">
    {error && <p role="status">Не удалось загрузить новые отзывы. <button className="text-link form-retry" type="button" onClick={() => load(state.page + (state.reviews.length ? 1 : 0))}>Повторить</button></p>}
    <div className="review-grid">{state.reviews.map((review) => <article className="review-card" key={review.id}>
      <span className="review-rating" aria-label={"Оценка " + review.rating + " из пяти"}>{"★".repeat(review.rating)}</span>
      <p>{review.message}</p><footer><strong>{review.name}</strong><span>{dateFormat.format(new Date(review.createdAt))}</span></footer>
    </article>)}</div>
    {state.next && !error && <button className="button button-paper" type="button" disabled={busy} onClick={() => load(state.page + 1)}>Ещё отзывы</button>}
  </div>;
}

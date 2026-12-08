"use client";

import { useEffect, useState, type FormEvent } from "react";
import { services } from "../lib/studio";
import { addDays, bookingDays, dateLabel, studioDate, type Slot } from "../lib/studio-time";

import { SubmissionInbox } from "./submission-inbox";

const endpoint = "/api/admin/availability";

export function ScheduleEditor() {
  const [token, setToken] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => setToday(studioDate()), []);

  async function request<T = void>(method = "GET", id?: string, body?: Record<string, string>) {
    const headers: HeadersInit = { Authorization: "Bearer " + token.trim() };
    if (body) headers["Content-Type"] = "application/json";
    const response = await fetch(endpoint + (id ? "?id=" + encodeURIComponent(id) : ""), {
      method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store",
    });
    if (response.status === 204) return undefined as T;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) setUnlocked(false);
      throw Error((data as { error?: string } | null)?.error || "Не удалось обновить расписание. Попробуйте ещё раз.");
    }
    return data as T;
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setFeedback("");
    try {
      await action();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Произошла ошибка.");
    } finally {
      setBusy(false);
    }
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const data = await request<{ slots: Slot[] }>();
      setSlots(data.slots);
      setUnlocked(true);
      setFeedback("Расписание загружено.");
    });
  }

  function saveSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    void run(async () => {
      const { slot } = await request<{ slot: Slot }>("POST", undefined, {
        service: String(fields.get("service")), date: String(fields.get("date")), time: String(fields.get("time")),
      });
      setSlots((current) => [...current, slot].sort((left, right) => {
        return (left.date + left.time + left.service).localeCompare(right.date + right.time + right.service);
      }));
      setFeedback("Окно опубликовано.");
    });
  }

  function unpublish(slot: Slot) {
    void run(async () => {
      await request("DELETE", slot.id);
      setSlots((current) => current.filter((item) => item.id !== slot.id));
      setFeedback("Окно снято с публикации.");
    });
  }

  return (
    <>
      {!unlocked ? (
        <form className="admin-card admin-form" method="post" onSubmit={signIn}>
          <label className="field"><span>Ключ доступа</span><input type="password" autoComplete="current-password" required
            value={token} onChange={(event) => setToken(event.target.value)} /></label>
          <button type="submit" className="button button-primary" disabled={busy || !today}>Открыть расписание</button>
        </form>
      ) : (
        <>
          <form className="admin-card admin-form" onSubmit={saveSlot}>
            <div className="admin-fields">
              <label className="field"><span>Услуга</span><select name="service" required>
                {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
              </select></label>
              <label className="field"><span>Дата</span><input name="date" type="date" min={today} max={today ? addDays(today, bookingDays) : undefined} required /></label>
              <label className="field"><span>Время (Красноярск)</span><input name="time" type="time" min="09:00" max="19:59" required /></label>
            </div>
            <button type="submit" className="button button-primary" disabled={busy}>Опубликовать окно</button>
          </form>
          <section className="admin-card" aria-labelledby="published">
            <h2 id="published">Опубликованные окна</h2>
            {slots.length ? (
              <ul className="admin-slots">
                {slots.map((slot) => <li key={slot.id}>
                  <span><strong>{dateLabel(slot.date)} · {slot.time}</strong><small>{services.find((item) => item.id === slot.service)?.title}</small></span>
                  <button type="button" className="button button-outline" disabled={busy} onClick={() => unpublish(slot)}>Снять</button>
                </li>)}
              </ul>
            ) : <p className="admin-status">Ближайших окон пока нет.</p>}
          </section>
          <SubmissionInbox token={token} />
          <button type="button" className="text-link button-ghost" disabled={busy} onClick={() => {
            setUnlocked(false); setToken(""); setSlots([]); setFeedback("");
          }}>Закрыть редактор</button>
        </>
      )}
      <p className="admin-status" role="status">{busy ? "Обновляем расписание…" : feedback}</p>
    </>
  );
}

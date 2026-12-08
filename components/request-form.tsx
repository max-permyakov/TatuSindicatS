"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { studioLinks } from "../lib/navigation";
import { contactMethods, sketchOptions, tattooAreas, tattooColors, type RequestKind } from "../lib/submissions";

const labels = {
  booking: ["Отправить заявку", "Заявка получена. Администратор свяжется с вами для подтверждения."],
  estimate: ["Запросить стоимость", "Запрос получен. Мастер свяжется с вами для оценки стоимости."],
  contact: ["Отправить сообщение", "Сообщение получено. Студия ответит по указанной почте."],
  review: ["Отправить отзыв", "Спасибо! Отзыв появится после проверки администратором."],
} as const;

export function RequestForm({ kind, context }: { kind: RequestKind; context?: { service: string; date?: string; time?: string } }) {
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [notice, setNotice] = useState<{ ok: boolean; message: string }>();
  const requestId = useRef("");
  const fail = "Отправка временно недоступна. Попробуйте ещё раз или позвоните в студию.";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    requestId.current ||= crypto.randomUUID();
    setBusy(true);
    setNotice(undefined);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(data), ...context, id: requestId.current, kind,
          consent: data.has("consent"), areas: data.getAll("area"),
        }),
      });
      const result = await response.json() as { error?: string; received?: boolean };
      if (!response.ok || !result.received) {
        setNotice({ ok: false, message: result.error || fail });
        return;
      }
      requestId.current = "";
      form.reset();
      setNotice({ ok: true, message: labels[kind][1] });
    } catch {
      setNotice({ ok: false, message: fail });
    } finally {
      setBusy(false);
    }
  }

  return <form className="request-form" method="post" onSubmit={submit} onInput={() => { if (!busy) requestId.current = ""; }}>
    <fieldset disabled={busy}>
      {kind === "estimate" && <>
        <fieldset className="form-options">
          <legend>Где хотите сделать татуировку?</legend>
          <div className="option-list">{tattooAreas.map((area) => <label key={area}>
            <input type="checkbox" name="area" value={area} /> {area}
          </label>)}</div>
        </fieldset>
        <div className="form-grid">
          <Choice label="Цвет" name="color" items={tattooColors} />
          <Choice label="Эскиз" name="sketch" items={sketchOptions} />
        </div>
        <Choice label="Как с вами связаться?" name="method" items={contactMethods} />
      </>}
      {kind === "review" && <Choice label="Оценка" name="rating" items={["5", "4", "3", "2", "1"]} />}
      <div className="form-grid">
        <label className="field"><span>Ваше имя</span><input name="name" autoComplete="name" required minLength={2} maxLength={80} /></label>
        {kind === "contact" && <label className="field"><span>Электронная почта</span>
          <input name="contact" type="email" autoComplete="email" maxLength={160} required /></label>}
        {(kind === "estimate" || kind === "booking") && <label className="field"><span>Номер телефона</span>
          <input name="contact" type="tel" autoComplete="tel" minLength={10} maxLength={36} placeholder="+7" required /></label>}
      </div>
      <label className="field"><span>{kind === "contact" ? "Сообщение" : kind === "review" ? "Ваш отзыв" : "Дополнительная информация"}</span>
        <textarea name="message" rows={kind === "booking" ? 2 : 4} maxLength={2000}
          minLength={kind === "contact" || kind === "review" ? 5 : undefined} required={kind === "contact" || kind === "review"} />
      </label>
      <label className="form-trap" aria-hidden="true">Ваш сайт<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="form-consent"><input type="checkbox" name="consent" required />
        <span>Соглашаюсь на обработку данных. <a href={studioLinks.privacy} target="_blank" rel="noreferrer">Как студия их использует</a></span>
      </label>
      <button type="submit" className="button button-primary" disabled={busy || !ready}>{busy ? "Отправляем…" : labels[kind][0]}</button>
    </fieldset>
    {notice && <p className={notice.ok ? "form-notice" : "form-notice form-error"} role={notice.ok ? "status" : "alert"}>{notice.message}</p>}
  </form>;
}

function Choice({ label, name, items }: { label: string; name: string; items: readonly string[] }) {
  return <label className="field"><span>{label}</span><select name={name} aria-label={label} defaultValue="" required>
    <option value="" disabled>Выберите</option>
    {items.map((item) => <option key={item} value={item}>{item}</option>)}
  </select></label>;
}

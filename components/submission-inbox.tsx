"use client";

import { useEffect, useState } from "react";
import { services } from "../lib/studio";
import { requestKinds, requestTitles, type RequestKind, type Submission } from "../lib/submissions";

const endpoint = "/api/admin/submissions";
const statuses: Record<string, string> = {
  new: "Новая", processed: "Обработана", pending: "На проверке", published: "Опубликован", rejected: "Снят",
};
const detailLabels: Record<string, string> = {
  service: "Услуга", date: "Дата", time: "Время", areas: "Место", color: "Цвет", sketch: "Эскиз", method: "Связь", rating: "Оценка",
};
const dateFormat = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Krasnoyarsk" });

export function SubmissionInbox({ token }: { token: string }) {
  const [kind, setKind] = useState<RequestKind>("booking");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Submission[]>([]);
  const [next, setNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string>();
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotice("");
    fetch(endpoint + "?" + new URLSearchParams({ kind, page: String(page) }), {
      signal: controller.signal, headers: { Authorization: "Bearer " + token.trim() }, cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) throw Error();
      const data = await response.json() as { rows: Submission[]; next: boolean };
      setRows(data.rows);
      setNext(data.next);
    }).catch(() => {
      if (!controller.signal.aborted) { setRows([]); setNext(false); setNotice("Не удалось загрузить список."); }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [kind, page, token]);

  async function update(row: Submission, status: string) {
    setSaving(row.id);
    setNotice("");
    try {
      const response = await fetch(endpoint, { method: "PATCH", headers: {
        Authorization: "Bearer " + token.trim(), "Content-Type": "application/json",
      }, body: JSON.stringify({ id: row.id, status }) });
      const result = await response.json() as { row?: Submission; error?: string };
      if (!response.ok || !result.row) {
        setNotice(result.error || "Не удалось изменить статус.");
        return;
      }
      setRows((current) => current.map((item) => item.id === row.id ? result.row! : item));
    } catch {
      setNotice("Не удалось изменить статус.");
    } finally {
      setSaving(undefined);
    }
  }

  return <section className="admin-card inbox" aria-labelledby="inbox-title">
    <h2 id="inbox-title">Заявки и отзывы</h2>
    <label className="field"><span>Раздел</span><select aria-label="Раздел" value={kind} onChange={(event) => {
      setKind(event.target.value as RequestKind); setPage(1);
    }}>{requestKinds.map((value) => <option key={value} value={value}>{requestTitles[value]}</option>)}</select></label>
    {notice && <p role="status" className="admin-status">{notice}</p>}
    {loading ? <p className="admin-status" role="status">Загружаем записи…</p> : rows.length ? <ul className="inbox-list">
      {rows.map((row) => <li key={row.id}>
        <h3>{row.name}</h3>
        <p className="inbox-meta">{dateFormat.format(new Date(row.createdAt))} · {statuses[row.status]}</p>
        {row.contact && <a className="text-link" href={(row.kind === "contact" ? "mailto:" : "tel:") + row.contact}>{row.contact}</a>}
        {Object.keys(row.details).length > 0 && <dl className="inbox-details">{Object.entries(row.details).map(([key, value]) => <div key={key}>
          <dt>{detailLabels[key] ?? key}</dt>
          <dd>{key === "service" ? services.find((service) => service.id === value)?.title ?? value :
            Array.isArray(value) ? value.join(", ") : value}</dd>
        </div>)}</dl>}
        {row.message && <p className="inbox-message">{row.message}</p>}
        <div className="button-row">
          {row.kind === "review" ? <>
            {row.status !== "published" && <button className="button button-primary" disabled={saving === row.id} onClick={() => update(row, "published")}>Опубликовать отзыв</button>}
            {row.status !== "rejected" && <button className="button button-outline" disabled={saving === row.id} onClick={() => update(row, "rejected")}>Снять отзыв</button>}
          </> : <button className="button button-outline" disabled={saving === row.id}
            onClick={() => update(row, row.status === "new" ? "processed" : "new")}>
            {row.status === "new" ? "Отметить обработанной" : "Вернуть в новые"}
          </button>}
        </div>
      </li>)}
    </ul> : !notice && <p className="admin-status">Записей пока нет.</p>}
    {!loading && (page > 1 || next) && <div className="button-row">
      {page > 1 && <button className="button button-outline" onClick={() => setPage(page - 1)}>Назад</button>}
      {next && <button className="button button-outline" onClick={() => setPage(page + 1)}>Дальше</button>}
    </div>}
  </section>;
}

"use client";

import { CalendarDays, ChevronDown, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { phone, services, vk, type Service } from "../lib/studio";
import { addDays, bookingDays, dateLabel, studioDate, type Slot } from "../lib/studio-time";

import { RequestForm } from "./request-form";

export function Booking() {
  const [service, setService] = useState<Service>("consultation");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "offline">("loading");
  const [selected, setSelected] = useState<string>();
  const [preferredDate, setPreferredDate] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(studioDate());
    const requested = new URLSearchParams(window.location.search).get("service");
    const match = services.find((item) => item.id === requested);
    if (match) setService(match.id);
    const controller = new AbortController();
    fetch("/api/availability", { signal: controller.signal, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw Error("Availability unavailable");
        return response.json() as Promise<{ slots: Slot[] }>;
      })
      .then((data: { slots: Slot[] }) => {
        setSlots(data.slots);
        setStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("offline"); });
    return () => controller.abort();
  }, []);

  const serviceSlots = slots.filter((slot) => slot.service === service);
  const activeSlot = serviceSlots.find((slot) => slot.id === selected);
  const dates = [...new Set(serviceSlots.map((slot) => slot.date))];
  const activeDate = activeSlot?.date ?? (dates.includes(preferredDate) ? preferredDate : dates[0]);
  const dateLimit = today ? addDays(today, bookingDays) : "";
  const fallbackDate = preferredDate && preferredDate >= today && preferredDate <= dateLimit ? preferredDate : "";
  const chosenDate = activeSlot?.date ?? fallbackDate;
  const title = services.find((item) => item.id === service)?.title;
  const message = ["Здравствуйте! Хочу записаться в студию «Синдикат».", "Услуга: " + title + ".",
    chosenDate ? "Желаемая дата: " + dateLabel(chosenDate) + (activeSlot ? ", " + activeSlot.time : "") + "." : "",
    "Подскажите, пожалуйста, когда можно прийти."].filter(Boolean).join("\n");

  return (
    <div className="booking-card">
      <div className="booking-title"><CalendarDays size={22} /><h3>Дата визита</h3></div>
      <label className="field"><span>Услуга</span><span className="select-wrap">
        <select aria-label="Услуга" value={service} onChange={(event) => {
          setService(event.target.value as Service);
          setSelected(undefined);
          setPreferredDate("");
        }}>
          {services.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
        <ChevronDown size={17} aria-hidden="true" />
      </span></label>

      {status === "loading" ? <p className="booking-status" role="status">Проверяем расписание…</p> : dates.length > 0 ? (
        <fieldset className="availability">
          <legend>Свободные окна · время Красноярска</legend>
          <div className="slot-date-list" aria-label="Выберите день">
            {dates.map((date) => <button type="button" key={date} aria-pressed={activeDate === date}
              onClick={() => { setPreferredDate(date); setSelected(undefined); }}>{dateLabel(date)}</button>)}
          </div>
          <div className="slot-time-list" aria-label="Выберите время">
            {serviceSlots.filter((slot) => slot.date === activeDate).map((slot) => (
              <button type="button" key={slot.id} aria-pressed={slot.id === selected}
                onClick={() => { setSelected(slot.id); setPreferredDate(slot.date); }}>{slot.time}</button>
            ))}
          </div>
        </fieldset>
      ) : (
        <>
          <p className="booking-status" role="status">{status === "offline" ? "Расписание временно недоступно. Уточните время в студии." : "Свободные окна пока не опубликованы. Можно предложить удобную дату."}</p>
          <label className="field">
            <span>Желаемая дата <small>· по желанию</small></span>
            <input type="date" min={today} max={dateLimit} value={preferredDate}
              onChange={(event) => { setPreferredDate(event.target.value); setSelected(undefined); }} />
          </label>
        </>
      )}
      <details className="booking-request" open>
        <summary>Заявка администратору</summary>
        <RequestForm kind="booking" context={{ service, date: chosenDate || undefined, time: activeSlot?.time }} />
      </details>
      <div className="button-row booking-actions">
        <a className="button button-primary" href={"https://wa.me/79676090888?text=" + encodeURIComponent(message)}
          target="_blank" rel="noreferrer"><MessageCircle size={17} /> Написать в WhatsApp</a>
        <a className="button button-outline" href={phone.href}><Phone size={16} /> Позвонить</a>
      </div>
      <p className="booking-note">Студия подтвердит запись в переписке или по телефону. Также можно <a href={vk} target="_blank" rel="noreferrer">написать ВКонтакте</a>.</p>
    </div>
  );
}

export const studioTimeZone = "Asia/Krasnoyarsk";
export const bookingDays = 60;

const dateKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: studioTimeZone, year: "numeric", month: "2-digit", day: "2-digit",
});
const timeFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: studioTimeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const fullDateFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC", day: "numeric", month: "long", weekday: "short",
});

export function studioDate(now = new Date()) {
  return dateKeyFormat.format(now);
}

export function studioMinute(now = new Date()) {
  return studioDate(now) + "T" + timeFormat.format(now);
}

export function addDays(date: string, days: number) {
  const utc = new Date(date + "T00:00:00Z");
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function dateLabel(date: string) {
  return fullDateFormat.format(new Date(date + "T00:00:00Z"));
}

export type Slot = { id: string; service: string; date: string; time: string };

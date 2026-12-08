export const requestKinds = ["booking", "estimate", "contact", "review"] as const;
export type RequestKind = (typeof requestKinds)[number];

export const requestTitles: Record<RequestKind, string> = {
  booking: "Запись на сеанс", estimate: "Оценка стоимости", contact: "Сообщение", review: "Отзыв",
};

export const tattooAreas = ["Рука", "Нога", "Шея", "Торс", "Спина"] as const;
export const tattooColors = ["Цветное", "Чёрно-белое"] as const;
export const contactMethods = ["Звонок", "WhatsApp", "Telegram"] as const;
export const sketchOptions = ["Нужен эскиз", "Эскиз уже есть"] as const;

export type Submission = {
  id: string;
  kind: RequestKind;
  status: string;
  name: string;
  contact: string;
  message: string;
  details: Record<string, string | string[]>;
  createdAt: string;
};

export type PublishedReview = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  rating: number;
};

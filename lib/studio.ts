export const phone = { label: "+7 (967) 609-08-88", href: "tel:+79676090888" };
export const vk = "https://vk.com/tattoo_sindikat";
export const maps = "https://yandex.ru/maps/org/12629095805/";
export const flamp = "https://krasnoyarsk.flamp.ru/firm/sindikat_tatu_studiya-70000001036336897";

export const services = [
  { id: "consultation", title: "Консультация", price: "Бесплатно", description: "Обсудим идею, место, размер и бюджет. Можно прийти с референсами или придумать эскиз вместе." },
  { id: "tattoo", title: "Художественное тату", price: "от 2 500 ₽", description: "Индивидуальные эскизы, цвет и чёрно-белые работы. От небольших деталей до больших проектов." },
  { id: "piercing", title: "Пирсинг", price: "от 800 ₽", description: "Пирсинг ушей, лица и тела. Поможем подобрать украшение, объясним правила ухода." },
  { id: "cover", title: "Перекрытие тату", price: "По эскизу", description: "Разберём, что можно сохранить в старой работе, и разработаем композицию для перекрытия." },
  { id: "removal", title: "Лазерное удаление", price: "от 1 000 ₽", description: "На консультации обсудим, можно ли осветлить татуировку для перекрытия и сколько потребуется сеансов." },
  { id: "henna", title: "Временное тату хной", price: "от 800 ₽", description: "Роспись хной по готовому рисунку или вашему эскизу." },
  { id: "brows", title: "Броу-арт и татуаж", price: "По консультации", description: "Оформление бровей и перманентный макияж." },
] as const;

export type Service = (typeof services)[number]["id"];
export const artists = [
  { id: "max", name: "Максим Крючков", role: "Художественная татуировка", image: "/media/max.webp", service: "tattoo", description: "В студии с 2011 года. Работает с акварелью, маори и трэш-полькой, берётся за перекрытие старых татуировок." },
  { id: "darya", name: "Дарья", role: "Пирсинг", image: "/media/darya.webp", service: "piercing", description: "Мастер с опытом более десяти лет и действующий медик. Поможет с выбором прокола и украшения." },
] as const;

export const categories = ["Все", "Чёрно-белые", "Цветные", "Пирсинг"] as const;
type Category = Exclude<(typeof categories)[number], "Все">;

export type Work = { image: string; title: string; category: Category; area: string };
export const works: Work[] = [
  { image: "samurai", title: "Самурай", category: "Цветные", area: "Рука" },
  { image: "butterflies", title: "Бабочки", category: "Чёрно-белые", area: "Кисть" },
  { image: "berries", title: "Ягоды", category: "Цветные", area: "Рука" },
  { image: "ear", title: "Пирсинг уха", category: "Пирсинг", area: "Ухо" },
  { image: "dragon", title: "Дракон", category: "Цветные", area: "Рука" },
  { image: "flower", title: "Цветок", category: "Цветные", area: "Нога" },
  { image: "abstraction", title: "Абстракция", category: "Чёрно-белые", area: "Спина" },
  { image: "helix", title: "Композиция из украшений", category: "Пирсинг", area: "Ухо" },
  { image: "eagle", title: "Орёл", category: "Чёрно-белые", area: "Грудь" },
  { image: "frog", title: "Лягушка", category: "Цветные", area: "Рука" },
  { image: "botanics", title: "Ботаника", category: "Цветные", area: "Бедро" },
  { image: "lip", title: "Прокол губы", category: "Пирсинг", area: "Губа" },
  { image: "snake", title: "Змея", category: "Чёрно-белые", area: "Ключица" },
  { image: "blue", title: "Синий огонь", category: "Цветные", area: "Рука" },
  { image: "chicano", title: "Чикано", category: "Чёрно-белые", area: "Плечо" },
  { image: "nose", title: "Прокол крыла носа", category: "Пирсинг", area: "Нос" },
  { image: "sleeve", title: "Рукав в стиле чикано", category: "Чёрно-белые", area: "Рука" },
  { image: "father", title: "Отец и сын", category: "Чёрно-белые", area: "Рука" },
  { image: "rose", title: "Роза", category: "Чёрно-белые", area: "Рука" },
  { image: "wolf", title: "Волк", category: "Чёрно-белые", area: "Грудь" },
];

export const reviews = [
  { name: "Василиса", date: "7 ноября 2024", summary: "Делала первую татуировку. Мастер помог разобраться с идеей, подсказал, как будет лучше, и после сеанса объяснил, как ухаживать." },
  { name: "Елена", date: "3 октября 2024", summary: "Несколько лет решалась на татуировку. Максим помог подобрать рисунок и внимательно отнёсся к деталям. Уже во время сеанса появилась идея для следующей работы." },
  { name: "Анастасия", date: "3 октября 2024", summary: "Пришла со своим референсом, а на месте обсудили другой эскиз, который понравился ещё больше. Максим спокойно ответил на все вопросы." },
] as const;

export const faqs = [
  { question: "Что делать, если у меня пока нет эскиза?", answer: "Начните с бесплатной консультации. Расскажите мастеру об идее, покажите картинки, которые вам нравятся. Мастер предложит композицию и адаптирует её под место на теле." },
  { question: "Как узнать точную стоимость?", answer: "Цена зависит от сложности, размера, места и количества сеансов. Пришлите пару референсов или приходите на консультацию. Ориентиры есть в разделе «Услуги и цены»." },
  { question: "Можно ли сделать тату или пирсинг до 18 лет?", answer: "Студия принимает клиентов с 14 лет. До 18 лет требуется присутствие родителя или законного представителя, его письменное разрешение и документы для проверки." },
  { question: "Можно ли купить подарочный сертификат?", answer: "Да. У студии есть подарочные карты и сертификаты на услуги. За актуальными номиналами и условиями обратитесь к администратору." },
] as const;

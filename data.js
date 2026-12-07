// Список аэропортов. Пользователь выбирает только из него — вписать свой город нельзя.
const AIRPORTS = [
  { code: "ALA", city: "Алматы", country: "Казахстан" },
  { code: "NQZ", city: "Астана", country: "Казахстан" },
  { code: "MOW", city: "Москва", country: "Россия" },
  { code: "LED", city: "Санкт-Петербург", country: "Россия" },
  { code: "IST", city: "Стамбул", country: "Турция" },
  { code: "DXB", city: "Дубай", country: "ОАЭ" },
  { code: "LON", city: "Лондон", country: "Великобритания" },
  { code: "PAR", city: "Париж", country: "Франция" },
  { code: "BER", city: "Берлин", country: "Германия" },
  { code: "ROM", city: "Рим", country: "Италия" },
  { code: "MAD", city: "Мадрид", country: "Испания" },
  { code: "NYC", city: "Нью-Йорк", country: "США" },
  { code: "LAX", city: "Лос-Анджелес", country: "США" },
  { code: "YTO", city: "Торонто", country: "Канада" },
  { code: "TYO", city: "Токио", country: "Япония" },
  { code: "SEL", city: "Сеул", country: "Южная Корея" },
  { code: "BJS", city: "Пекин", country: "Китай" },
  { code: "BKK", city: "Бангкок", country: "Таиланд" },
  { code: "DEL", city: "Дели", country: "Индия" },
  { code: "SYD", city: "Сидней", country: "Австралия" },
  { code: "CAI", city: "Каир", country: "Египет" },
  { code: "GRU", city: "Сан-Паулу", country: "Бразилия" }
];

const AIRLINES = ["Air Astana", "Turkish Airlines", "Emirates", "Lufthansa", "Qatar Airways", "Aeroflot"];

// Находит аэропорт по коду (например "ALA")
function findAirport(code) {
  return AIRPORTS.find(function (a) { return a.code === code; });
}

// Популярные направления.
// photos — фото по ссылкам (пробуем по очереди), image — запасная картинка из папки img/.
// Запасная показывается всегда как фон, поэтому карточка никогда не бывает пустой.
const WIKI = "https://commons.wikimedia.org/wiki/Special:FilePath/";
const POPULAR = [
  { code: "IST", image: "img/istanbul.svg", photos: [WIKI + "Hagia_Sophia_Mars_2013.jpg?width=600", WIKI + "Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg?width=600"] },
  { code: "DXB", image: "img/dubai.svg", photos: [WIKI + "Burj_Khalifa.jpg?width=600", WIKI + "Dubai_Marina_Skyline.jpg?width=600", WIKI + "Downtown_Dubai.jpg?width=600"] },
  { code: "PAR", image: "img/paris.svg", photos: [WIKI + "Tour_Eiffel_Wikimedia_Commons.jpg?width=600", WIKI + "Paris_-_Eiffelturm_und_Marsfeld2.jpg?width=600"] },
  { code: "TYO", image: "img/tokyo.svg", photos: [WIKI + "Skyscrapers_of_Shinjuku_2009_January.jpg?width=600", WIKI + "Mount_Fuji_from_Hotel_Mt_Fuji_1994-1-9.jpg?width=600"] },
  { code: "NYC", image: "img/newyork.svg", photos: [WIKI + "New_york_times_square-terabass.jpg?width=600"] },
  { code: "BKK", image: "img/bangkok.svg", photos: [WIKI + "Wat_Arun_Bangkok.jpg?width=600"] }
];

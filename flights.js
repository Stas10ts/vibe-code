// Генерация рейсов и цен. Настоящих данных нет, поэтому всё "придумывается",
// но для одного маршрута и даты результат всегда одинаковый (используем хеш).

// Классы обслуживания: во сколько раз дороже эконома
const CLASSES = {
  economy: { label: "Эконом", factor: 1 },
  comfort: { label: "Комфорт", factor: 1.4 },
  business: { label: "Бизнес", factor: 2.5 }
};

// Во сколько раз цена в каждом месяце отличается от средней (январь ... декабрь)
const SEASON = [1.0, 0.85, 0.9, 1.0, 1.05, 1.2, 1.4, 1.45, 1.1, 0.95, 0.85, 1.25];

function hash(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) % 1000003;
  }
  return h;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

// Базовая цена маршрута за одного пассажира, в $
function routeBasePrice(from, to) {
  return 120 + (hash(from + to) % 380);
}

// Возвращает массив из 4 рейсов на выбранную дату
function generateFlights(from, to, date) {
  const durationHours = 2 + (hash(from + to) % 11); // 2–12 часов, зависит от маршрута
  const season = SEASON[Number(date.slice(5, 7)) - 1];
  const flights = [];

  for (let i = 0; i < 4; i++) {
    const seed = hash(from + to + date + i);
    const departHour = 5 + ((seed + i * 5) % 17);
    const minute = (seed % 4) * 15;
    flights.push({
      id: from + to + date + i,
      from: from,
      to: to,
      date: date,
      airline: AIRLINES[seed % AIRLINES.length],
      depart: pad(departHour) + ":" + pad(minute),
      arrive: pad((departHour + durationHours) % 24) + ":" + pad(minute),
      duration: durationHours + " ч",
      price: Math.round(routeBasePrice(from, to) * season * (0.9 + (seed % 25) / 100))
    });
  }
  return flights;
}

// Итоговая цена: цена × пассажиры × класс (× 1.9, если туда-обратно: скидка 5% на обратный)
function calcTotal(price, search) {
  const roundFactor = search.roundTrip ? 1.9 : 1;
  return Math.round(price * search.pax * CLASSES[search.cls].factor * roundFactor);
}

// Цены по 12 месяцам — для графика «когда лучше лететь»
function monthlyPrices(from, to) {
  return SEASON.map(function (factor, month) {
    return Math.round(routeBasePrice(from, to) * factor * (0.95 + (hash(from + to + month) % 10) / 100));
  });
}

// Цены за последние N дней — для графика «когда было дешевле»
function priceHistory(from, to, days) {
  const points = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const wave = 0.1 * Math.sin(i / 3);                 // плавные колебания
    const noise = ((hash(from + to + iso) % 13) - 6) / 100; // небольшой случайный шум
    const price = routeBasePrice(from, to) * SEASON[d.getMonth()] * (1 + wave + noise);
    points.push({ date: iso, price: Math.round(price) });
  }
  return points;
}

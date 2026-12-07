// Графики без библиотек: мы сами собираем SVG-картинку из текста.
// Цвета графиков заданы в style.css (классы .bar, .line и т.д.).

const MONTHS_SHORT = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
const MONTHS_IN = ["январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"];

// Столбчатый график: values — 12 цен по месяцам
function barChartSvg(values) {
  const W = 600, H = 240, left = 44, right = 8, top = 16, bottom = 28;
  const plotH = H - top - bottom;
  const step = (W - left - right) / values.length;
  const barW = step * 0.62;
  const max = Math.max.apply(null, values);
  const min = Math.min.apply(null, values);

  let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Цены по месяцам">';
  // горизонтальные линии сетки и подписи цен слева
  for (let i = 0; i <= 3; i++) {
    const y = top + (plotH * i) / 3;
    svg += '<line class="grid" x1="' + left + '" x2="' + (W - right) + '" y1="' + y + '" y2="' + y + '"/>';
    svg += '<text class="axis-text" x="' + (left - 6) + '" y="' + (y + 4) + '" text-anchor="end">$' + Math.round(max * (1 - i / 3)) + "</text>";
  }
  values.forEach(function (value, i) {
    const h = (value / max) * plotH;
    const x = left + step * i + (step - barW) / 2;
    const y = top + plotH - h;
    const cls = value === min ? "bar best" : value === max ? "bar worst" : "bar";
    svg += '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="3"><title>' + MONTHS_SHORT[i] + ": $" + value + "</title></rect>";
    svg += '<text class="axis-text" x="' + (x + barW / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + MONTHS_SHORT[i] + "</text>";
    if (value === min || value === max) {
      svg += '<text class="axis-text strong" x="' + (x + barW / 2) + '" y="' + (y - 4) + '" text-anchor="middle">$' + value + "</text>";
    }
  });
  return svg + "</svg>";
}

// Линейный график: points — [{date, price}, ...]
function lineChartSvg(points) {
  const W = 600, H = 240, left = 44, right = 14, top = 20, bottom = 28;
  const plotH = H - top - bottom;
  const prices = points.map(function (p) { return p.price; });
  const min = Math.min.apply(null, prices);
  const max = Math.max.apply(null, prices);
  const range = max - min || 1;
  const yMin = min - range * 0.15;
  const yMax = max + range * 0.15;

  const x = function (i) { return left + (i * (W - left - right)) / (points.length - 1); };
  const y = function (value) { return top + ((yMax - value) / (yMax - yMin)) * plotH; };

  let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Цены за 30 дней">';
  for (let i = 0; i <= 3; i++) {
    const value = yMax - ((yMax - yMin) * i) / 3;
    svg += '<line class="grid" x1="' + left + '" x2="' + (W - right) + '" y1="' + y(value) + '" y2="' + y(value) + '"/>';
    svg += '<text class="axis-text" x="' + (left - 6) + '" y="' + (y(value) + 4) + '" text-anchor="end">$' + Math.round(value) + "</text>";
  }
  const line = points.map(function (p, i) { return x(i) + "," + y(p.price); }).join(" ");
  svg += '<polygon class="area" points="' + x(0) + "," + (top + plotH) + " " + line + " " + x(points.length - 1) + "," + (top + plotH) + '"/>';
  svg += '<polyline class="line" points="' + line + '"/>';

  // подписи дат по оси X (каждая 6-я)
  points.forEach(function (p, i) {
    if (i % 6 === 0 || i === points.length - 1) {
      svg += '<text class="axis-text" x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + p.date.slice(8, 10) + "." + p.date.slice(5, 7) + "</text>";
    }
  });

  // отмечаем самую низкую и самую высокую цену
  const iMin = prices.indexOf(min);
  const iMax = prices.indexOf(max);
  svg += '<circle class="dot-min" cx="' + x(iMin) + '" cy="' + y(min) + '" r="5"><title>Минимум: $' + min + "</title></circle>";
  svg += '<circle class="dot-max" cx="' + x(iMax) + '" cy="' + y(max) + '" r="5"><title>Максимум: $' + max + "</title></circle>";
  svg += '<text class="axis-text strong" x="' + x(iMin) + '" y="' + (y(min) + 18) + '" text-anchor="middle">$' + min + "</text>";
  svg += '<text class="axis-text strong" x="' + x(iMax) + '" y="' + (y(max) - 9) + '" text-anchor="middle">$' + max + "</text>";
  return svg + "</svg>";
}

// "2026-12-06" -> "06.12"
function shortDate(iso) {
  return iso.slice(8, 10) + "." + iso.slice(5, 7);
}

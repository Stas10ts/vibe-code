// Главный файл: связывает страницу (HTML) с остальными модулями.

let lastSearch = null; // последний поиск (города, даты, пассажиры, класс)
let sortBy = "price";  // как сортировать рейсы: "price" или "time"
let authMode = "register";
const touched = {};    // какие поля формы пользователь уже "потрогал"

const el = function (id) { return document.getElementById(id); };

// Небольшое сообщение в углу экрана
function showNotice(text) {
  const box = el("notice");
  box.textContent = text;
  box.classList.remove("hidden");
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(function () { box.classList.add("hidden"); }, 3500);
}

// ---------- Списки в форме поиска ----------
function fillSelect(select, placeholder) {
  select.innerHTML = '<option value="">' + placeholder + "</option>";
  AIRPORTS.forEach(function (a) {
    const option = document.createElement("option");
    option.value = a.code;
    option.textContent = a.city + ", " + a.country + " (" + a.code + ")";
    select.appendChild(option);
  });
}

function fillClasses() {
  Object.keys(CLASSES).forEach(function (key) {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = CLASSES[key].label;
    el("cls").appendChild(option);
  });
}

// Кнопка ⇄ меняет города местами
function swapCities() {
  const from = el("from").value;
  el("from").value = el("to").value;
  el("to").value = from;
}

// Поле «дата возвращения» видно только при «туда-обратно»
function toggleReturn() {
  const on = el("roundTrip").checked;
  el("returnRow").classList.toggle("hidden", !on);
  if (!on) el("returnDate").value = "";
}

// ---------- Шапка ----------
function renderAuthBox() {
  const user = getCurrentUser();
  const box = el("authBox");
  box.innerHTML = "";
  if (user) {
    const hello = document.createElement("span");
    hello.textContent = "Привет, " + (user.firstName || user.name.split(" ")[0]) + "!";
    const out = document.createElement("button");
    out.textContent = "Выйти";
    out.addEventListener("click", function () {
      logoutUser();
      renderAuthBox();
      renderTickets();
    });
    box.append(hello, out);
  } else {
    const btn = document.createElement("button");
    btn.textContent = "Регистрация / Вход";
    btn.addEventListener("click", function () { openAuth("register"); });
    box.appendChild(btn);
  }
}

// ---------- Регистрация и вход ----------
// Для каждого поля — функция проверки. Она возвращает текст ошибки или "".
const AUTH_RULES = {
  firstName: function () { return validateNamePart(el("firstName").value, "имя"); },
  lastName: function () { return validateNamePart(el("lastName").value, "фамилию"); },
  email: function () { return validateEmail(el("email").value); },
  password: function () {
    if (authMode === "login") return el("password").value === "" ? "Введите пароль." : "";
    return validatePassword(el("password").value);
  },
  confirm: function () { return validateConfirm(el("password").value, el("confirm").value); },
  terms: function () { return validateTerms(el("terms").checked); }
};

// Какие поля проверяем в текущем режиме
function activeFields() {
  return authMode === "register"
    ? ["firstName", "lastName", "email", "password", "confirm", "terms"]
    : ["email", "password"];
}

// Показываем ошибку под полем и красим рамку (красная / зелёная)
function showFieldError(id) {
  const error = AUTH_RULES[id]();
  el(id + "Error").textContent = error;
  if (id !== "terms") {
    el(id).classList.toggle("invalid", error !== "");
    el(id).classList.toggle("valid", error === "");
  }
  return error;
}

function validateAuthForm() {
  let allGood = true;
  activeFields().forEach(function (id) {
    touched[id] = true;
    if (showFieldError(id) !== "") allGood = false;
  });
  return allGood;
}

function updateStrength() {
  const result = passwordStrength(el("password").value);
  el("strengthBar").className = "s" + result.score;
  el("strengthBar").style.width = (el("password").value === "" ? 0 : (result.score + 1) * 20) + "%";
  el("strengthText").textContent = result.label;
}

function resetAuthForm() {
  el("authForm").reset();
  Object.keys(AUTH_RULES).forEach(function (id) {
    touched[id] = false;
    el(id + "Error").textContent = "";
    if (id !== "terms") el(id).classList.remove("invalid", "valid");
  });
  el("authError").textContent = "";
  el("password").type = "password";
  el("confirm").type = "password";
  el("togglePass").textContent = "Показать";
  updateStrength();
}

function openAuth(mode) {
  authMode = mode;
  const isRegister = mode === "register";
  el("authTitle").textContent = isRegister ? "Регистрация" : "Вход";
  el("authSubmit").textContent = isRegister ? "Зарегистрироваться" : "Войти";
  el("authSwitch").textContent = isRegister ? "Уже есть аккаунт" : "Создать аккаунт";
  document.querySelectorAll(".register-only").forEach(function (block) {
    block.classList.toggle("hidden", !isRegister);
  });
  resetAuthForm();
  if (!el("authDialog").open) el("authDialog").showModal();
}

function handleAuthSubmit(event) {
  event.preventDefault(); // не перезагружаем страницу
  if (!validateAuthForm()) return;

  const email = el("email").value;
  const password = el("password").value;
  const result = authMode === "register"
    ? registerUser(el("firstName").value, el("lastName").value, email, password)
    : loginUser(email, password);

  if (!result.ok) {
    el("authError").textContent = result.error;
    return;
  }
  el("authDialog").close();
  renderAuthBox();
  renderTickets();
  showNotice(authMode === "register" ? "Аккаунт создан. Добро пожаловать!" : "Вы вошли в аккаунт.");
}

// Подключаем проверку «на лету»: при уходе с поля и при вводе
function setupLiveValidation() {
  Object.keys(AUTH_RULES).forEach(function (id) {
    const field = el(id);
    field.addEventListener("blur", function () { touched[id] = true; showFieldError(id); });
    field.addEventListener(id === "terms" ? "change" : "input", function () {
      if (touched[id]) showFieldError(id);
    });
  });
  el("password").addEventListener("input", function () {
    updateStrength();
    if (touched.confirm) showFieldError("confirm"); // пароль изменился — перепроверяем повтор
  });
  el("togglePass").addEventListener("click", function () {
    const hide = el("password").type === "password";
    el("password").type = hide ? "text" : "password";
    el("confirm").type = hide ? "text" : "password";
    el("togglePass").textContent = hide ? "Скрыть" : "Показать";
  });
}

// ---------- Поиск, рейсы, графики ----------
function handleSearch(event) {
  event.preventDefault();
  const search = {
    from: el("from").value,
    to: el("to").value,
    date: el("depart").value,
    roundTrip: el("roundTrip").checked,
    returnDate: el("returnDate").value,
    pax: parseInt(el("pax").value, 10),
    cls: el("cls").value
  };

  const error = validateSearch(search.from, search.to, search.date, search.pax, search.roundTrip, search.returnDate);
  el("searchError").textContent = error;
  if (error) return;

  lastSearch = search;
  renderFlights();
  renderAnalytics();
}

function renderFlights() {
  const s = lastSearch;
  const flights = generateFlights(s.from, s.to, s.date);
  const cheapest = Math.min.apply(null, flights.map(function (f) { return f.price; }));
  flights.sort(sortBy === "price"
    ? function (a, b) { return a.price - b.price; }
    : function (a, b) { return a.depart.localeCompare(b.depart); });

  const box = el("results");
  box.innerHTML = "";
  const panel = document.createElement("div");
  panel.className = "panel";

  // Заголовок и выбор сортировки
  const bar = document.createElement("div");
  bar.className = "toolbar";
  const title = document.createElement("h2");
  title.textContent = findAirport(s.from).city + " → " + findAirport(s.to).city;
  const sortLabel = document.createElement("label");
  sortLabel.className = "inline";
  sortLabel.innerHTML = 'Сортировка <select id="sortBy"><option value="price">По цене</option><option value="time">По времени вылета</option></select>';
  bar.append(title, sortLabel);
  panel.appendChild(bar);
  sortLabel.querySelector("select").value = sortBy;
  sortLabel.querySelector("select").addEventListener("change", function (e) {
    sortBy = e.target.value;
    renderFlights();
  });

  const info = document.createElement("p");
  info.className = "insight";
  info.textContent = "Вылет " + s.date + (s.roundTrip ? ", возвращение " + s.returnDate : "") +
    " · " + s.pax + " пасс. · " + CLASSES[s.cls].label;
  panel.appendChild(info);

  flights.forEach(function (flight) {
    const row = document.createElement("div");
    row.className = "flight";
    const badge = flight.price === cheapest ? '<span class="badge">Самый дешёвый</span>' : "";
    row.innerHTML =
      '<img class="plane" src="img/plane.svg" alt="" width="28" height="28">' +
      '<div><div class="times">' + flight.depart + " – " + flight.arrive + " " + badge + "</div>" +
      '<div class="meta">' + flight.airline + ", в пути " + flight.duration + "</div></div>" +
      '<div><span class="price">$' + calcTotal(flight.price, s) + "</span></div>";
    const buy = document.createElement("button");
    buy.textContent = "Купить";
    buy.addEventListener("click", function () { buyTicket(flight); });
    row.lastChild.appendChild(buy);
    panel.appendChild(row);
  });
  box.appendChild(panel);
}

// Графики «когда лучше лететь» и «как менялась цена»
function renderAnalytics() {
  const s = lastSearch;
  const months = monthlyPrices(s.from, s.to);
  const history = priceHistory(s.from, s.to, 30);

  const bestMonth = months.indexOf(Math.min.apply(null, months));
  const worstMonth = months.indexOf(Math.max.apply(null, months));
  el("monthInsight").innerHTML =
    "Дешевле всего лететь в <strong>" + MONTHS_IN[bestMonth] + "</strong> (от $" + months[bestMonth] +
    "), дороже всего — в <strong>" + MONTHS_IN[worstMonth] + "</strong> (до $" + months[worstMonth] + ").";
  el("monthChart").innerHTML = barChartSvg(months);

  const prices = history.map(function (p) { return p.price; });
  const min = Math.min.apply(null, prices);
  const max = Math.max.apply(null, prices);
  const today = prices[prices.length - 1];
  const average = Math.round(prices.reduce(function (sum, p) { return sum + p; }, 0) / prices.length);
  const diff = Math.round(((today - average) / average) * 100);
  const verdict = diff <= 0 ? "ниже средней на " + Math.abs(diff) + "% — хороший момент для покупки"
                            : "выше средней на " + diff + "% — возможно, стоит подождать";
  el("historyInsight").innerHTML =
    "Было дешевле всего: <strong>" + shortDate(history[prices.indexOf(min)].date) + "</strong> ($" + min +
    "), дороже всего: <strong>" + shortDate(history[prices.indexOf(max)].date) + "</strong> ($" + max +
    "). Сегодня $" + today + " — " + verdict + ".";
  el("historyChart").innerHTML = lineChartSvg(history);

  el("analytics").classList.remove("hidden");
}

// ---------- Покупка и билеты ----------
function buyTicket(flight) {
  const user = getCurrentUser();
  if (!user) {
    el("searchError").textContent = "Чтобы купить билет, сначала зарегистрируйтесь.";
    openAuth("register");
    return;
  }
  const s = lastSearch;
  const code = "SW" + Math.random().toString(36).slice(2, 7).toUpperCase(); // код брони
  addTicket(user.email, {
    code: code,
    route: findAirport(flight.from).city + " → " + findAirport(flight.to).city,
    date: flight.date,
    returnDate: s.roundTrip ? s.returnDate : "",
    time: flight.depart,
    airline: flight.airline,
    pax: s.pax,
    cls: CLASSES[s.cls].label,
    total: calcTotal(flight.price, s),
    passenger: user.name
  });
  el("searchError").textContent = "";
  renderTickets();
  showNotice("Билет куплен! Код брони: " + code);
  el("ticketsPanel").scrollIntoView({ behavior: "smooth" });
}

function renderTickets() {
  const user = getCurrentUser();
  const panel = el("ticketsPanel");
  const list = el("ticketList");
  list.innerHTML = "";
  if (!user) {
    panel.classList.add("hidden");
    return;
  }
  panel.classList.remove("hidden");
  const tickets = getTickets(user.email);
  if (tickets.length === 0) {
    list.innerHTML = '<p class="empty">Пока билетов нет. Найдите рейс и нажмите «Купить».</p>';
    return;
  }
  tickets.forEach(function (t) {
    const div = document.createElement("div");
    div.className = "ticket";
    const text = document.createElement("span"); // textContent — защита от вставки чужого кода
    text.textContent = "[" + t.code + "] " + t.route + ", " + t.date + " " + t.time +
      (t.returnDate ? " (обратно " + t.returnDate + ")" : "") + ", " + t.airline + ", " + t.cls +
      ". " + t.passenger + ", мест: " + t.pax + ". Итого: $" + t.total;
    const cancel = document.createElement("button");
    cancel.className = "ghost";
    cancel.textContent = "Отменить";
    cancel.addEventListener("click", function () {
      removeTicket(user.email, t.code);
      renderTickets();
      showNotice("Билет " + t.code + " отменён.");
    });
    div.append(text, cancel);
    list.appendChild(div);
  });
}

// ---------- Популярные направления ----------
function renderPopular() {
  const box = el("popular");
  POPULAR.forEach(function (place) {
    const airport = findAirport(place.code);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dest";
    card.style.backgroundImage = 'url("' + place.image + '")'; // запасная картинка — всегда на фоне
    const photo = document.createElement("img");
    photo.alt = airport.city;
    const caption = document.createElement("span");
    caption.innerHTML = airport.city + "<small>" + airport.country + "</small>";
    card.append(photo, caption);

    // Пробуем фото по очереди: загрузилось — показываем, нет — берём следующее
    let index = 0;
    function tryPhoto() {
      if (index >= place.photos.length) return; // все ссылки не сработали — остаётся запасная картинка
      photo.src = place.photos[index];
      index++;
    }
    photo.addEventListener("load", function () { photo.classList.add("loaded"); });
    photo.addEventListener("error", tryPhoto);
    tryPhoto();

    card.addEventListener("click", function () {
      el("to").value = place.code;
      el("searchForm").scrollIntoView({ behavior: "smooth" });
      el("depart").focus();
    });
    box.appendChild(card);
  });
}

// ---------- Запуск ----------
function init() {
  fillSelect(el("from"), "Выберите город вылета");
  fillSelect(el("to"), "Выберите город прилёта");
  fillClasses();
  const today = new Date().toISOString().slice(0, 10);
  el("depart").min = today;      // в календаре нельзя выбрать прошлое
  el("returnDate").min = today;

  el("searchForm").addEventListener("submit", handleSearch);
  el("swap").addEventListener("click", swapCities);
  el("roundTrip").addEventListener("change", toggleReturn);

  el("authForm").addEventListener("submit", handleAuthSubmit);
  el("authSwitch").addEventListener("click", function () {
    openAuth(authMode === "register" ? "login" : "register");
  });
  el("authClose").addEventListener("click", function () { el("authDialog").close(); });
  setupLiveValidation();

  renderPopular();
  renderAuthBox();
  renderTickets();
}

init();

// Фиктивная регистрация. Данные хранятся в localStorage браузера (настоящего сервера нет).
// Важно: в настоящем сайте пароли так хранить нельзя — это только учебная имитация.

const USERS_KEY = "skyway_users";
const SESSION_KEY = "skyway_session";
const TICKETS_KEY = "skyway_tickets";

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (e) {
    return fallback; // если данные испорчены — начинаем с пустых
  }
}

// Первая буква заглавная: "иван" -> "Иван"
function capitalize(word) {
  const w = word.trim();
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

function registerUser(firstName, lastName, email, password) {
  const users = readJson(USERS_KEY, []);
  const mail = email.trim().toLowerCase();
  if (users.some(function (u) { return u.email === mail; })) {
    return { ok: false, error: "Эта почта уже зарегистрирована. Нажмите «Уже есть аккаунт»." };
  }
  const first = capitalize(firstName);
  const last = capitalize(lastName);
  users.push({ firstName: first, lastName: last, name: first + " " + last, email: mail, password: password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, mail);
  return { ok: true };
}

function loginUser(email, password) {
  const users = readJson(USERS_KEY, []);
  const mail = email.trim().toLowerCase();
  const user = users.find(function (u) { return u.email === mail && u.password === password; });
  if (!user) return { ok: false, error: "Неверная почта или пароль." };
  localStorage.setItem(SESSION_KEY, mail);
  return { ok: true };
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

// Возвращает текущего пользователя или null
function getCurrentUser() {
  const mail = localStorage.getItem(SESSION_KEY);
  return readJson(USERS_KEY, []).find(function (u) { return u.email === mail; }) || null;
}

function getTickets(email) {
  return readJson(TICKETS_KEY, {})[email] || [];
}

function addTicket(email, ticket) {
  const all = readJson(TICKETS_KEY, {});
  all[email] = (all[email] || []).concat(ticket);
  localStorage.setItem(TICKETS_KEY, JSON.stringify(all));
}

// Отмена билета по коду бронирования
function removeTicket(email, code) {
  const all = readJson(TICKETS_KEY, {});
  all[email] = (all[email] || []).filter(function (t) { return t.code !== code; });
  localStorage.setItem(TICKETS_KEY, JSON.stringify(all));
}

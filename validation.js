// Все проверки ввода. Каждая функция возвращает текст ошибки или "" (пустая строка = всё хорошо).

// Одно слово из букв (русских/английских), внутри можно дефис или апостроф: Анна-Мария
const NAME_PART_REGEX = /^[A-Za-zА-Яа-яЁё]+([-'][A-Za-zА-Яа-яЁё]+)*$/;
// Что-то + @ + что-то + точка + что-то. Без пробелов.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// label — как назвать поле в сообщении: "имя" или "фамилию"
function validateNamePart(text, label) {
  const value = text.trim();
  if (value === "") return "Введите " + label + ".";
  if (!NAME_PART_REGEX.test(value)) return "Только буквы, без цифр, пробелов и символов.";
  if (value.length < 2) return "Слишком короткое значение.";
  return "";
}

function validateEmail(email) {
  const value = email.trim();
  if (value === "") return "Введите почту.";
  if (!EMAIL_REGEX.test(value)) return "Почта должна быть в формате name@mail.com (с символом @).";
  return "";
}

function validatePassword(password) {
  if (password === "") return "Введите пароль.";
  if (password.length < 6) return "Пароль — минимум 6 символов.";
  if (!/\d/.test(password)) return "В пароле нужна хотя бы одна цифра.";
  return "";
}

function validateConfirm(password, confirm) {
  if (confirm === "") return "Повторите пароль.";
  if (password !== confirm) return "Пароли не совпадают.";
  return "";
}

function validateTerms(checked) {
  return checked ? "" : "Нужно принять правила сервиса.";
}

// Оценка надёжности пароля: число от 0 до 4 и подпись
function passwordStrength(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[a-zа-я]/.test(password) && /[A-ZА-Я]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-zА-Яа-я0-9]/.test(password)) score++;
  const labels = ["Очень слабый", "Слабый", "Средний", "Хороший", "Отличный"];
  if (password === "") return { score: 0, label: "Надёжность пароля" };
  return { score: score, label: labels[score] };
}

function validateSearch(from, to, date, pax, roundTrip, returnDate) {
  if (from === "") return "Выберите, откуда летите.";
  if (to === "") return "Выберите, куда летите.";
  if (from === to) return "Город вылета и прилёта не могут совпадать.";
  if (date === "") return "Выберите дату вылета в календаре.";
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) return "Дата вылета не может быть в прошлом.";
  if (roundTrip) {
    if (returnDate === "") return "Выберите дату возвращения.";
    if (returnDate < date) return "Возвращение не может быть раньше вылета.";
  }
  if (!Number.isInteger(pax) || pax < 1 || pax > 9) return "Пассажиров должно быть от 1 до 9.";
  return "";
}

const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Warsaw",
});

const dayMonthFormat = new Intl.DateTimeFormat("pl-PL", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Europe/Warsaw",
});

const dateTimeFormat = new Intl.DateTimeFormat("pl-PL", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Warsaw",
});

const isoDateFormat = new Intl.DateTimeFormat("sv-SE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Warsaw",
});

export function getTodayIsoDate() {
  return isoDateFormat.format(new Date());
}

export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}

export function formatDateTime(date: string) {
  return dateTimeFormat.format(new Date(date));
}

export function formatDateRange(start: string, end: string) {
  return `${dayMonthFormat.format(new Date(start))}–${formatDate(end)}`;
}

export function countDaysInclusive(start: string, end: string) {
  const days = (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;
  return Number.isInteger(days) && days >= 1 ? days : null;
}

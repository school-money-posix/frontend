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

const timeFormat = new Intl.DateTimeFormat("pl-PL", {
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

export function getIsoDate(date: string) {
  return isoDateFormat.format(new Date(date));
}

function getRelativeDay(date: string) {
  const day = getIsoDate(date);
  if (day === getTodayIsoDate()) {
    return "Today";
  }
  if (day === isoDateFormat.format(Date.now() - 86_400_000)) {
    return "Yesterday";
  }
  return null;
}

export function formatTime(date: string) {
  return timeFormat.format(new Date(date));
}

export function formatDay(date: string) {
  return getRelativeDay(date) ?? formatDate(date);
}

export function formatRecentDate(date: string) {
  const day = getRelativeDay(date);
  if (day === "Today") {
    return formatTime(date);
  }
  return day ?? dayMonthFormat.format(new Date(date));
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

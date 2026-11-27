const dateTimeFormat = new Intl.DateTimeFormat('sk-SK', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const timeFormat = new Intl.DateTimeFormat('sk-SK', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const isoWithoutOffset = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;

export function parseApiDate(value) {
  if (typeof value === 'string' && isoWithoutOffset.test(value)) {
    return new Date(`${value}Z`);
  }
  return value ? new Date(value) : new Date(NaN);
}

export function dateTimeLabel(value) {
  const date = parseApiDate(value);
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date);
}

export function timeLabel(date) {
  return timeFormat.format(date);
}

function pad(number) {
  return String(number).padStart(2, '0');
}

export function toDateTimeInput(value) {
  const date = parseApiDate(value);
  if (Number.isNaN(date.getTime())) return '';

  const day = [String(date.getFullYear()).padStart(4, '0'), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  const time = [pad(date.getHours()), pad(date.getMinutes())].join(':');
  const seconds = date.getSeconds();
  const milliseconds = date.getMilliseconds();

  if (milliseconds) {
    return `${day}T${time}:${pad(seconds)}.${String(milliseconds).padStart(3, '0')}`;
  }
  return seconds ? `${day}T${time}:${pad(seconds)}` : `${day}T${time}`;
}

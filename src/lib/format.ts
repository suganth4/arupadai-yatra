const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const rupeesWithPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});
const shortDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const clock = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

export function money(paise: number) {
  return (paise % 100 ? rupeesWithPaise : rupees).format(paise / 100);
}

export function parseAmount(input: string, allowZero = false) {
  const value = input.trim();
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return paise > 0 || allowZero ? paise : null;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function dateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function timeValue(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function localDate(date: string, time = '12:00') {
  return new Date(`${date}T${time}:00`);
}

export function displayDate(date: string) {
  return shortDate.format(localDate(date));
}

export function displayTime(time: string) {
  return clock.format(localDate('2000-01-01', time));
}

export function dateRange(start: string, end: string) {
  return start === end
    ? displayDate(start)
    : `${displayDate(start)} – ${displayDate(end)}`;
}

export function mobileNumber(value: string) {
  return value.replace(/[\s()-]/g, '').replace(/^\+?91(?=\d{10}$)/, '');
}

export function selectOptions<T extends string>(values: readonly T[]) {
  return values.map((value) => ({ label: value, value }));
}

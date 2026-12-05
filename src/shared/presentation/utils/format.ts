const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function todayDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

const formats: Record<string, { symbol: string; locale: string }> = {
  CLP: { symbol: '$', locale: 'es-CL' },
  USD: { symbol: 'US$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'es-ES' },
  MXN: { symbol: 'MX$', locale: 'es-MX' },
};

export function formatMoney(cents: number, currency: string) {
  const value = cents / 100;
  const format = formats[currency];
  if (!format) return `${currency} ${value.toLocaleString('es-CL')}`;
  return format.symbol + value.toLocaleString(format.locale, {
    minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: 'always',
  });
}

export function daysBetween(start: string, end: string) {
  return Math.round((Date.parse(end.slice(0, 10)) - Date.parse(start.slice(0, 10))) / 86_400_000);
}

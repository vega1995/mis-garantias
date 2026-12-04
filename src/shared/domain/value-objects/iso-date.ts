/** Fecha de calendario o fecha y hora en formato ISO-8601. */
export type IsoDate = string;

const millisecondsPerDay = 86_400_000;
const isoDatePattern = /^((?:\d{4}|[+-]\d{6})-\d{2}-\d{2})(T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

export function dateTime(value: IsoDate): number {
  const [, date, timestamp, zone] = isoDatePattern.exec(value) ?? [];
  const calendarTime = Date.parse(date ?? '');
  // Las horas sin zona se interpretan en UTC para obtener el mismo resultado en cada dispositivo.
  const time = Date.parse(timestamp && !zone ? `${value}Z` : value);

  if (!Number.isFinite(time) || !Number.isFinite(calendarTime)
    || new Date(calendarTime).toISOString().split('T')[0] !== date) {
    throw new RangeError(`Fecha ISO-8601 inválida: ${value}`);
  }

  return time;
}

function calendarDate(value: IsoDate): Date {
  dateTime(value);
  return new Date(value.split('T')[0]);
}

function replaceCalendarDate(value: IsoDate, date: Date): IsoDate {
  const [, timestamp] = value.split('T');
  const calendar = date.toISOString().split('T')[0];
  return timestamp ? `${calendar}T${timestamp}` : calendar;
}

export function addMonths(value: IsoDate, months: number): IsoDate {
  if (!Number.isInteger(months)) {
    throw new RangeError('La duración debe expresarse en meses enteros.');
  }

  const date = calendarDate(value);
  const day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + months, 1);
  const lastDay = new Date(date);
  lastDay.setUTCMonth(date.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(day, lastDay.getUTCDate()));

  return replaceCalendarDate(value, date);
}

export function addDays(value: IsoDate, days: number): IsoDate {
  if (!Number.isInteger(days)) {
    throw new RangeError('El desplazamiento debe expresarse en días enteros.');
  }

  const date = calendarDate(value);
  const result = new Date(date.getTime() + days * millisecondsPerDay);
  return replaceCalendarDate(value, result);
}

export interface DateRange {
  readonly startDate: IsoDate;
  readonly endDate: IsoDate;
}

export function includesDate({ startDate, endDate }: DateRange, at: IsoDate): boolean {
  const time = dateTime(at);
  if (time < dateTime(startDate)) {
    return false;
  }

  const endTime = dateTime(endDate);
  if (endDate.includes('T')) {
    return time <= endTime;
  }

  // Una fecha sin hora incluye el día de vencimiento completo en UTC.
  return time < endTime + millisecondsPerDay;
}

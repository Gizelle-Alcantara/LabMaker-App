import { MONTHS } from './constants.js';

export function pad(n) {
  return String(n).padStart(2, '0');
}

/** Formats a Date as a 'YYYY-MM-DD' key, used everywhere as a map/lookup key. */
export function dateKey(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function startOfDay(d) {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

/** e.g. "terça-feira, 22 de julho" */
export function fmtDateLong(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const wd = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'][dt.getDay()];
  return `${wd}, ${d} de ${MONTHS[m - 1]}`;
}

/** e.g. "22 jul" */
export function fmtShort(key) {
  const [, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** e.g. "14:32" for today, otherwise falls back to fmtShort. */
export function fmtNotifTime(d) {
  const isToday = dateKey(d) === dateKey(new Date());
  return isToday ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : fmtShort(dateKey(d));
}

/** Remaining capacity for a booking slot. */
export function remaining(slot) {
  const used = slot.booked.reduce((s, b) => s + b.pessoas, 0);
  return Math.max(0, slot.capacity - used);
}

/** Escapes user-provided text before interpolating it into an HTML template string. */
export function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

/** Builds a flat array of Date objects (and leading `null` blanks) for a month grid. */
export function buildDayCells(monthCursor) {
  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const first = new Date(year, month, 1);
  const startWeekday = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

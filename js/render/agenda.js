import { state, today } from '../state.js';
import { ICONS } from '../icons.js';
import { MONTHS, WEEKDAYS } from '../constants.js';
import { dateKey, remaining, fmtDateLong, buildDayCells } from '../utils.js';

export function renderAgendaScreen() {
  const isAdmin = state.role === 'admin';
  return `
    <div class="subheader">
      <button class="back-btn" data-action="go" data-screen="home">${ICONS.back}</button>
      <h2>Agendamentos</h2>
      ${isAdmin ? '<span class="subtitle-tag">gerenciar</span>' : ''}
    </div>
    ${renderCalendarCard()}
    ${state.agenda.selectedDate ? (isAdmin ? renderAdminDayPanel() : renderUserDayPanel()) : ''}
  `;
}

function renderCalendarCard() {
  const mc = state.agenda.monthCursor;
  const cells = buildDayCells(mc);
  const isAdmin = state.role === 'admin';

  const rows = cells.map((d) => {
    if (!d) return `<button class="day-cell blank" disabled></button>`;
    const key = dateKey(d);
    const isPast = d < today;
    const slots = state.availability[key];
    const hasSlots = slots && slots.length > 0;
    const hasCapacity = hasSlots && slots.some((s) => remaining(s) > 0);
    const isToday = key === dateKey(today);
    const isSelected = key === state.agenda.selectedDate;

    let cls = 'day-cell';
    let disabled = isPast;
    if (isPast) cls += ' past';
    else if (!hasSlots) cls += ' empty';
    else if (hasCapacity) cls += ' available';
    else cls += ' full';
    if (isToday) cls += ' today';
    if (isSelected) cls += ' selected';
    if (!isAdmin && !hasSlots) disabled = true;

    return `<button class="${cls}" ${disabled ? 'disabled' : ''} data-action="pick-date" data-date="${key}">
      ${d.getDate()}${cls.includes('available') ? '<span class="dot"></span>' : ''}
    </button>`;
  }).join('');

  return `<div class="cal-card">
    <div class="cal-nav">
      <button data-action="month" data-dir="-1">${ICONS.chevronL}</button>
      <h3>${MONTHS[mc.getMonth()]} ${mc.getFullYear()}</h3>
      <button data-action="month" data-dir="1">${ICONS.chevronR}</button>
    </div>
    <div class="weekdays">${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div>
    <div class="days">${rows}</div>
    <div class="legend">
      <span><i class="a"></i> Disponível</span>
      <span><i class="f"></i> Lotado / indisponível</span>
    </div>
  </div>`;
}

function renderUserDayPanel() {
  const key = state.agenda.selectedDate;
  const slots = state.availability[key] || [];
  return `<div class="detail-panel">
    <h3>${fmtDateLong(key)}</h3>
    ${slots.length === 0 ? `<p class="empty-note">Nenhum horário disponível nesta data.</p>` : slots.map((s) => {
      const rem = remaining(s);
      const showForm = state.agenda.selectingSlot === s.id;
      return `<div class="slot-row" style="flex-direction:column; align-items:stretch;">
        <div style="display:flex; align-items:center; gap:10px;">
          <div>
            <span class="slot-time">${s.start} – ${s.end}</span>
            <span class="slot-cap ${rem === 0 ? 'zero' : ''}">${rem > 0 ? rem + ' de ' + s.capacity + ' vagas disponíveis' : 'Sem vagas disponíveis'}</span>
          </div>
          <button class="btn ${rem > 0 ? 'btn-accent' : 'btn-outline'} ml-auto" ${rem === 0 ? 'disabled' : ''} data-action="select-slot" data-slot="${s.id}">
            ${showForm ? 'Fechar' : 'Solicitar'}
          </button>
        </div>
        ${showForm ? renderBookingForm(s) : ''}
      </div>`;
    }).join('')}
  </div>`;
}

function renderBookingForm(slot) {
  return `<form class="inline-form" data-action="submit-booking" data-slot="${slot.id}">
    <div class="field"><label>Nome completo</label><input type="text" name="nome" required placeholder="Seu nome"></div>
    <div class="field-row">
      <div class="field"><label>Celular</label><input type="tel" name="celular" required placeholder="(71) 9 9999-9999"></div>
      <div class="field"><label>Pessoas</label><input type="number" name="pessoas" min="1" max="${remaining(slot)}" value="1" required></div>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-ink btn-block">Confirmar solicitação</button>
    </div>
  </form>`;
}

function renderAdminDayPanel() {
  const key = state.agenda.selectedDate;
  const slots = state.availability[key] || [];
  return `<div class="detail-panel">
    <h3>${fmtDateLong(key)}</h3>
    ${slots.length === 0 ? `<p class="empty-note">Nenhum horário cadastrado.</p>` : slots.map((s) => {
      const confirming = state.agenda.confirmDeleteSlot === s.id;
      return `<div class="slot-row">
        <div>
          <span class="slot-time">${s.start} – ${s.end}</span>
          <span class="slot-cap">Capacidade ${s.capacity} · ${s.booked.length} reserva(s)</span>
        </div>
        <button class="btn ${confirming ? 'btn-danger' : 'btn-outline'} ml-auto" data-action="delete-slot" data-slot="${s.id}">
          ${confirming ? 'Confirmar exclusão' : ICONS.trash}
        </button>
      </div>`;
    }).join('')}
    ${state.agenda.adminAdding ? renderAddSlotForm() : `<button class="btn btn-outline btn-block" style="margin-top:10px; display:flex; align-items:center; justify-content:center; gap:6px;" data-action="toggle-add-slot">${ICONS.plus} Adicionar horário</button>`}
  </div>`;
}

function renderAddSlotForm() {
  return `<form class="inline-form" data-action="submit-add-slot">
    <div class="field-row">
      <div class="field"><label>Início</label><input type="time" name="start" value="09:00" required></div>
      <div class="field"><label>Fim</label><input type="time" name="end" value="11:00" required></div>
    </div>
    <div class="field"><label>Capacidade (pessoas)</label><input type="number" name="capacity" min="1" value="4" required></div>
    <div class="form-actions">
      <button type="button" class="btn btn-outline" data-action="toggle-add-slot">Cancelar</button>
      <button type="submit" class="btn btn-accent btn-block">Salvar horário</button>
    </div>
  </form>`;
}

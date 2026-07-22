import { state, today } from '../state.js';
import { ICONS } from '../icons.js';
import { dateKey } from '../utils.js';

export function renderHome() {
  const isAdmin = state.role === 'admin';
  let stats = '';

  if (isAdmin) {
    const todayKey = dateKey(today);
    const todaySlots = state.availability[todayKey] || [];
    const todayBookings = todaySlots.reduce((s, sl) => s + sl.booked.length, 0);
    const emAndamento = state.requests.filter((r) => r.status === 'analise' || r.status === 'fazendo').length;
    stats = `<div class="admin-stats">
      <div class="stat-pill"><b>${todayBookings}</b><span>reservas hoje</span></div>
      <div class="stat-pill"><b>${emAndamento}</b><span>solicitações em andamento</span></div>
    </div>`;
  }

  return `
    <div class="hero-band">
      <p class="eyebrow">ESPAÇO MAKER · ${isAdmin ? 'PAINEL DO ADMINISTRADOR' : 'ÁREA DO SOLICITANTE'}</p>
      <h1>O que você precisa hoje?</h1>
    </div>
    ${stats}
    <div class="option-grid">
      <button class="option-card reg-marks" data-action="go" data-screen="agenda">
        <span class="opt-icon">${ICONS.calendar}</span>
        <span>
          <span class="opt-title">Agendamentos</span>
          <span class="opt-desc">${isAdmin ? 'Gerencie datas e horários do espaço Maker' : 'Reserve um horário para usar o espaço Maker'}</span>
        </span>
        <span class="chev">${ICONS.chevronR}</span>
      </button>
      <button class="option-card reg-marks" data-action="go" data-screen="solicitacoes">
        <span class="opt-icon">${ICONS.layers}</span>
        <span>
          <span class="opt-title">Solicitações</span>
          <span class="opt-desc">${isAdmin ? 'Acompanhe e atualize o andamento dos pedidos' : 'Abra e acompanhe pedidos de fabricação'}</span>
        </span>
        <span class="chev">${ICONS.chevronR}</span>
      </button>
      ${isAdmin ? `<button class="option-card reg-marks" data-action="go" data-screen="relatorios">
        <span class="opt-icon">${ICONS.report}</span>
        <span>
          <span class="opt-title">Relatórios</span>
          <span class="opt-desc">Gere e envie relatórios de uso do espaço Maker</span>
        </span>
        <span class="chev">${ICONS.chevronR}</span>
      </button>` : ''}
    </div>
    <button class="welcome-footer" style="display:block; margin:6px auto 0; background:none; border:none; text-decoration:underline; cursor:pointer;" data-action="go" data-screen="welcome">Trocar perfil</button>`;
}

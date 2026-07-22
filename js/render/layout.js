import { state, unreadCount } from '../state.js';
import { ICONS } from '../icons.js';
import { escapeHtml, fmtNotifTime } from '../utils.js';

export function renderTopbar() {
  const isAdmin = state.role === 'admin';
  const count = unreadCount(state.role);
  return `<header class="topbar">
    <div class="brand"><span class="brand-logo"><img src="assets/logo-senai.png" alt="SENAI"></span> Lab Maker</div>
    <div class="topbar-right">
      <button class="bell-btn" data-action="toggle-notif">
        ${ICONS.bell}
        ${count > 0 ? `<span class="bell-badge">${count > 9 ? '9+' : count}</span>` : ''}
      </button>
      <button class="role-toggle ${isAdmin ? 'is-admin' : ''}" data-action="${isAdmin ? 'toggle-role' : 'open-admin-gate'}">
        <span class="dot"></span> ${isAdmin ? 'Administrador' : 'Solicitante'}
      </button>
    </div>
  </header>
  ${state.notifPanelOpen ? renderNotifOverlay() : ''}`;
}

export function renderNotifOverlay() {
  const list = state.notifications.filter((n) => n.role === state.role).sort((a, b) => b.time - a.time);
  return `<div class="notif-overlay" data-action="close-notif"></div>
  <div class="notif-panel">
    <div class="notif-head">
      <h4>Notificações</h4>
      ${list.some((n) => !n.read) ? `<button data-action="mark-all-read">Marcar todas como lidas</button>` : ''}
    </div>
    <div class="notif-list">
      ${list.length === 0 ? `<div class="notif-empty">Nenhuma notificação por enquanto.</div>` :
        list.map((n) => `<button class="notif-item ${n.read ? 'read' : ''}" data-action="open-notif" data-id="${n.id}">
          <span class="n-dot"></span>
          <span>
            <span class="n-text">${escapeHtml(n.text)}</span>
            <span class="n-time">${fmtNotifTime(n.time)}</span>
          </span>
        </button>`).join('')}
    </div>
  </div>`;
}

export function renderBottomNav() {
  const item = (key, icon, label) =>
    `<button class="nav-btn ${state.screen === key ? 'active' : ''}" data-action="go" data-screen="${key}">${icon}<span>${label}</span></button>`;
  return `<nav class="bottomnav">
    ${item('home', ICONS.home, 'Início')}
    ${item('agenda', ICONS.calendar, 'Agendamentos')}
    ${item('solicitacoes', ICONS.layers, 'Solicitações')}
    ${state.role === 'admin' ? item('relatorios', ICONS.report, 'Relatórios') : ''}
  </nav>`;
}

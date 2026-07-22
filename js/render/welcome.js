import { ICONS } from '../icons.js';

const ROLE_ICONS = {
  solicitante: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>`,
  admin: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4Z"/><path d="m9 12 2 2 4-4"/></svg>`,
};

export function renderWelcomeScreen() {
  return `<div class="welcome-screen">
    <div class="welcome-logo">
      <img src="assets/logo-senai.png" alt="SENAI">
    </div>
    <p class="welcome-eyebrow">ESPAÇO MAKER</p>
    <h1>Bem-vindo ao Lab Maker</h1>
    <p class="welcome-sub">Selecione como você deseja continuar para acessar os agendamentos e as solicitações do espaço.</p>

    <div class="role-grid">
      <button class="role-card for-solicitante reg-marks" data-action="enter" data-role="solicitante">
        <span class="opt-icon">${ROLE_ICONS.solicitante}</span>
        <span>
          <span class="opt-title">Sou Solicitante</span>
          <span class="opt-desc">Agendar o espaço ou abrir uma solicitação</span>
        </span>
        <span class="chev">${ICONS.chevronR}</span>
      </button>
      <button class="role-card for-admin reg-marks" data-action="open-admin-gate">
        <span class="opt-icon">${ROLE_ICONS.admin}</span>
        <span>
          <span class="opt-title">Sou Administrador</span>
          <span class="opt-desc">Gerenciar calendário, solicitações e relatórios</span>
        </span>
        <span class="chev">${ICONS.chevronR}</span>
      </button>
    </div>

    <p class="welcome-footer">SENAI · LAB MAKER</p>
  </div>`;
}

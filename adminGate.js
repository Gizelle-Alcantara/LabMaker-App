import { state } from '../state.js';
import { ICONS } from '../icons.js';

export function renderAdminGateOverlay() {
  const err = state.adminGate.error;
  return `<div class="admin-gate-overlay" data-action="close-admin-gate"></div>
  <div class="admin-gate-panel">
    <div class="admin-gate-icon">${ICONS.lock}</div>
    <h3>Acesso restrito</h3>
    <p class="admin-gate-sub">Digite a senha de administrador para continuar.</p>
    <form class="admin-gate-form" data-action="submit-admin-gate">
      <div class="field"><label>Senha</label><input type="password" name="senha" required placeholder="••••••••" autofocus></div>
      ${err ? `<p class="admin-gate-error">${err}</p>` : ''}
      <div class="form-actions">
        <button type="button" class="btn btn-outline" data-action="close-admin-gate">Cancelar</button>
        <button type="submit" class="btn btn-ink btn-block">Entrar</button>
      </div>
    </form>
  </div>`;
}

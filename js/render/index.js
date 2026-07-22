import { state } from '../state.js';
import { ICONS } from '../icons.js';
import { renderTopbar, renderBottomNav } from './layout.js';
import { renderWelcomeScreen } from './welcome.js';
import { renderAdminGateOverlay } from './adminGate.js';
import { renderHome } from './home.js';
import { renderAgendaScreen } from './agenda.js';
import { renderSolicitacoesScreen } from './solicitacoes.js';
import { renderRelatoriosScreen } from './relatorios.js';
import { attachHandlers } from '../handlers.js';

function renderScreen() {
  if (state.screen === 'home') return renderHome();
  if (state.screen === 'agenda') return renderAgendaScreen();
  if (state.screen === 'solicitacoes') return renderSolicitacoesScreen();
  if (state.screen === 'relatorios') return renderRelatoriosScreen();
  return '';
}

/** Full re-render of the app into #root, then re-binds all event handlers. */
export function render() {
  const root = document.getElementById('root');
  const gate = state.adminGate.open ? renderAdminGateOverlay() : '';

  if (state.screen === 'welcome') {
    // Chrome-free entry screen: no topbar/bottom nav until a profile is chosen.
    root.innerHTML = `<div class="shell">${renderWelcomeScreen()}${gate}</div>`;
    attachHandlers();
    return;
  }

  root.innerHTML = `<div class="shell">
    ${renderTopbar()}
    <div class="content">${renderScreen()}</div>
    ${renderBottomNav()}
    ${state.toast ? `<div class="toast">${ICONS.check}${state.toast}</div>` : ''}
    ${gate}
  </div>`;
  attachHandlers();
}

/** Shows a transient bottom toast message for ~2.6s. */
export function setToast(msg) {
  state.toast = msg;
  render();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    state.toast = null;
    render();
  }, 2600);
}

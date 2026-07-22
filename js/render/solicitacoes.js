import { state } from '../state.js';
import { ICONS } from '../icons.js';
import { STAGES } from '../constants.js';
import { escapeHtml, fmtShort, dateKey } from '../utils.js';

export function renderSolicitacoesScreen() {
  const isAdmin = state.role === 'admin';
  return `
    <div class="subheader">
      <button class="back-btn" data-action="go" data-screen="home">${ICONS.back}</button>
      <h2>${isAdmin ? 'Todas as solicitações' : 'Solicitações'}</h2>
      ${isAdmin ? '<span class="subtitle-tag">gerenciar</span>' : ''}
    </div>
    ${isAdmin ? '' : `<div class="tabbar">
      <button class="tab-btn ${state.solic.tab === 'kanban' ? 'active' : ''}" data-action="solic-tab" data-tab="kanban">Acompanhar</button>
      <button class="tab-btn ${state.solic.tab === 'novo' ? 'active' : ''}" data-action="solic-tab" data-tab="novo">Nova solicitação</button>
    </div>`}
    ${(isAdmin || state.solic.tab === 'kanban') ? renderKanban() : renderNovaSolicitacaoForm()}
  `;
}

function renderKanban() {
  const isAdmin = state.role === 'admin';
  const cols = STAGES.map((stage, idx) => {
    const items = state.requests.filter((r) => r.status === stage.key).sort((a, b) => b.criadoEm - a.criadoEm);
    const cards = items.length === 0 ? `<div class="kcol-empty">Nenhuma solicitação</div>` : items.map((r) => {
      const canLeft = idx > 0;
      const canRight = idx < STAGES.length - 1;
      return `<div class="kcard reg-marks">
        <span class="kid mono" style="background:var(${stage.cs}); color:var(${stage.c});">${r.id}</span>
        <p class="kdesc">${escapeHtml(r.descricao)}</p>
        <div class="kmeta">
          <span>${escapeHtml(r.nome)}</span>
          <span class="ml-auto mono">${fmtShort(dateKey(r.criadoEm))}</span>
        </div>
        ${isAdmin ? `<div class="kmove">
          <button data-action="move-request" data-id="${r.id}" data-dir="-1" ${canLeft ? '' : 'disabled'}>${ICONS.chevronL} Voltar</button>
          <button data-action="move-request" data-id="${r.id}" data-dir="1" ${canRight ? '' : 'disabled'}>Avançar ${ICONS.chevronR}</button>
        </div>` : ''}
      </div>`;
    }).join('');

    return `<div class="kcol">
      <div class="kcol-head">
        <span class="kcol-bar" style="background:var(${stage.c});"></span>
        <h4>${stage.label}</h4>
        <span class="kcol-count">${items.length}</span>
      </div>
      ${cards}
    </div>`;
  }).join('');

  return `<div class="kanban-wrap"><div class="kanban-scroll">${cols}</div></div>`;
}

function renderNovaSolicitacaoForm() {
  return `<div class="form-panel">
    <form data-action="submit-request">
      <div class="field"><label>Nome completo</label><input type="text" name="nome" required placeholder="Seu nome"></div>
      <div class="field"><label>Celular</label><input type="tel" name="celular" required placeholder="(71) 9 9999-9999"></div>
      <div class="field"><label>Descrição da solicitação</label><textarea name="descricao" required placeholder="Descreva o que você precisa fabricar ou utilizar no Lab Maker"></textarea></div>
      <div class="toggle-row">
        <input type="checkbox" id="espec-toggle" ${state.solic.especNeeded ? 'checked' : ''}>
        <label for="espec-toggle">Esta solicitação possui especificações técnicas</label>
      </div>
      ${state.solic.especNeeded ? `<div class="field"><label>Especificações técnicas</label><textarea name="espec" placeholder="Medidas, materiais, arquivos de referência, etc."></textarea></div>` : ''}
      <div class="field">
        <label>Anexo</label>
        <label class="file-btn">${ICONS.clip} ${state.solic.fileName || 'Selecionar arquivo (opcional)'}<input type="file" name="anexo" style="display:none;"></label>
        <span class="file-name">Anexo é apenas ilustrativo nesta prévia.</span>
      </div>
      <button type="submit" class="btn btn-accent btn-block" style="margin-top:6px;">Enviar solicitação</button>
    </form>
  </div>`;
}

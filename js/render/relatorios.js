import { state, computeReportStats } from '../state.js';
import { ICONS } from '../icons.js';
import { escapeHtml, fmtShort, fmtNotifTime } from '../utils.js';

export function renderRelatoriosScreen() {
  const rel = state.relatorio;
  const stats = computeReportStats(rel.inicio, rel.fim);
  const history = [...state.reports].sort((a, b) => b.enviadoEm - a.enviadoEm);

  return `
    <div class="subheader">
      <button class="back-btn" data-action="go" data-screen="home">${ICONS.back}</button>
      <h2>Relatórios</h2>
      <span class="subtitle-tag">gerenciar</span>
    </div>

    <div class="form-panel" style="margin-bottom:14px;">
      <div class="field-row">
        <div class="field"><label>De</label><input type="date" id="rel-inicio" value="${rel.inicio}" max="${rel.fim}"></div>
        <div class="field"><label>Até</label><input type="date" id="rel-fim" value="${rel.fim}" min="${rel.inicio}"></div>
      </div>

      <div class="toggle-row" style="padding-bottom:6px;">
        <input type="checkbox" id="rel-tipo-agendamentos" ${rel.tipoAgendamentos ? 'checked' : ''}>
        <label for="rel-tipo-agendamentos">Incluir dados de agendamentos</label>
      </div>
      <div class="toggle-row" style="padding-bottom:2px;">
        <input type="checkbox" id="rel-tipo-solicitacoes" ${rel.tipoSolicitacoes ? 'checked' : ''}>
        <label for="rel-tipo-solicitacoes">Incluir dados de solicitações</label>
      </div>

      <div class="admin-stats" style="padding:14px 0 4px; margin:0;">
        ${rel.tipoAgendamentos ? `
        <div class="stat-pill"><b>${stats.reservas}</b><span>reservas no período</span></div>
        <div class="stat-pill"><b>${stats.pessoas}</b><span>pessoas atendidas</span></div>` : ''}
      </div>
      ${rel.tipoSolicitacoes ? `
      <div class="admin-stats" style="padding:${rel.tipoAgendamentos ? '0' : '14px'} 0 4px; margin:0;">
        <div class="stat-pill"><b>${stats.totalSolic}</b><span>solicitações abertas</span></div>
        <div class="stat-pill"><b>${stats.porStatus.concluido}</b><span>concluídas</span></div>
      </div>
      <p class="empty-note" style="padding-top:2px;">Recebido: ${stats.porStatus.recebido} · Análise: ${stats.porStatus.analise} · Fazendo: ${stats.porStatus.fazendo} · Concluído: ${stats.porStatus.concluido}</p>` : ''}

      ${(!rel.tipoAgendamentos && !rel.tipoSolicitacoes) ? `<p class="empty-note">Selecione ao menos um tipo de dado para incluir no relatório.</p>` : ''}

      <form data-action="submit-report" style="margin-top:6px;">
        <div class="field"><label>Enviar para (e-mail)</label><input type="email" name="destinatario" required placeholder="coordenacao@instituicao.edu.br"></div>
        <button type="submit" class="btn btn-accent btn-block" style="display:flex; align-items:center; justify-content:center; gap:8px;" ${(!rel.tipoAgendamentos && !rel.tipoSolicitacoes) ? 'disabled' : ''}>
          ${ICONS.send} Enviar relatório
        </button>
      </form>
    </div>

    <div class="subheader" style="padding-top:2px;"><h2 style="font-size:15px;">Histórico de envios</h2></div>
    <div class="form-panel" style="padding:6px 16px;">
      ${history.length === 0 ? `<p class="empty-note">Nenhum relatório enviado ainda.</p>` : history.map((r) => `
        <div class="slot-row" style="align-items:flex-start;">
          <div>
            <span class="slot-time mono">${r.id}</span>
            <span class="slot-cap">${fmtShort(r.inicio)} – ${fmtShort(r.fim)} · para ${escapeHtml(r.destinatario)}</span>
            <span class="slot-cap">${r.tipos.map((t) => (t === 'agendamentos' ? 'Agendamentos' : 'Solicitações')).join(' + ')}</span>
          </div>
          <span class="n-time ml-auto" style="margin-top:2px;">${fmtNotifTime(r.enviadoEm)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

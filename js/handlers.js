import { state, addNotification } from './state.js';
import { STAGES } from './constants.js';
import { remaining, fmtShort } from './utils.js';
import { render, setToast } from './render/index.js';
import { ADMIN_PASSWORD } from './config.js';

/** Re-binds all interactive elements after every render() call. */
export function attachHandlers() {
  const root = document.getElementById('root');

  root.querySelectorAll('[data-action]').forEach((el) => {
    if (el.tagName === 'FORM') return;
    el.addEventListener('click', onAction);
  });

  const especToggle = root.querySelector('#espec-toggle');
  if (especToggle) {
    especToggle.addEventListener('change', (e) => {
      state.solic.especNeeded = e.target.checked;
      render();
    });
  }

  const fileInput = root.querySelector('input[type=file]');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      state.solic.fileName = e.target.files[0] ? e.target.files[0].name : '';
      render();
    });
  }

  const relInicio = root.querySelector('#rel-inicio');
  if (relInicio) relInicio.addEventListener('change', (e) => { state.relatorio.inicio = e.target.value; render(); });
  const relFim = root.querySelector('#rel-fim');
  if (relFim) relFim.addEventListener('change', (e) => { state.relatorio.fim = e.target.value; render(); });
  const relTipoAg = root.querySelector('#rel-tipo-agendamentos');
  if (relTipoAg) relTipoAg.addEventListener('change', (e) => { state.relatorio.tipoAgendamentos = e.target.checked; render(); });
  const relTipoSol = root.querySelector('#rel-tipo-solicitacoes');
  if (relTipoSol) relTipoSol.addEventListener('change', (e) => { state.relatorio.tipoSolicitacoes = e.target.checked; render(); });

  root.querySelectorAll('form[data-action]').forEach((f) => {
    f.addEventListener('submit', onSubmit);
  });
}

function onAction(e) {
  const el = e.currentTarget;
  const action = el.dataset.action;

  if (action === 'enter') {
    state.role = el.dataset.role === 'admin' ? 'admin' : 'solicitante';
    state.screen = 'home';
    render();
    return;
  }

  if (action === 'open-admin-gate') {
    state.adminGate.open = true;
    state.adminGate.error = null;
    render();
    return;
  }

  if (action === 'close-admin-gate') {
    state.adminGate.open = false;
    state.adminGate.error = null;
    render();
    return;
  }

  if (action === 'toggle-role') {
    state.role = state.role === 'solicitante' ? 'admin' : 'solicitante';
    state.agenda.selectedDate = null;
    state.agenda.selectingSlot = null;
    state.agenda.adminAdding = false;
    state.agenda.confirmDeleteSlot = null;
    state.notifPanelOpen = false;
    if (state.role === 'solicitante' && state.screen === 'relatorios') state.screen = 'home';
    render();
    return;
  }

  if (action === 'go') {
    state.screen = el.dataset.screen;
    state.notifPanelOpen = false;
    if (state.screen !== 'agenda') {
      state.agenda.selectedDate = null;
      state.agenda.selectingSlot = null;
      state.agenda.adminAdding = false;
    }
    render();
    return;
  }

  if (action === 'toggle-notif') {
    state.notifPanelOpen = !state.notifPanelOpen;
    render();
    return;
  }

  if (action === 'close-notif') {
    state.notifPanelOpen = false;
    render();
    return;
  }

  if (action === 'mark-all-read') {
    state.notifications.filter((n) => n.role === state.role).forEach((n) => { n.read = true; });
    render();
    return;
  }

  if (action === 'open-notif') {
    const n = state.notifications.find((x) => x.id === el.dataset.id);
    if (n) {
      n.read = true;
      if (n.screen) state.screen = n.screen;
    }
    state.notifPanelOpen = false;
    render();
    return;
  }

  if (action === 'month') {
    const dir = Number(el.dataset.dir);
    const mc = state.agenda.monthCursor;
    state.agenda.monthCursor = new Date(mc.getFullYear(), mc.getMonth() + dir, 1);
    state.agenda.selectedDate = null;
    state.agenda.selectingSlot = null;
    state.agenda.adminAdding = false;
    render();
    return;
  }

  if (action === 'pick-date') {
    const key = el.dataset.date;
    state.agenda.selectedDate = state.agenda.selectedDate === key ? null : key;
    state.agenda.selectingSlot = null;
    state.agenda.adminAdding = false;
    state.agenda.confirmDeleteSlot = null;
    render();
    return;
  }

  if (action === 'select-slot') {
    const id = el.dataset.slot;
    state.agenda.selectingSlot = state.agenda.selectingSlot === id ? null : id;
    render();
    return;
  }

  if (action === 'toggle-add-slot') {
    state.agenda.adminAdding = !state.agenda.adminAdding;
    render();
    return;
  }

  if (action === 'delete-slot') {
    const id = el.dataset.slot;
    if (state.agenda.confirmDeleteSlot === id) {
      const key = state.agenda.selectedDate;
      state.availability[key] = (state.availability[key] || []).filter((s) => s.id !== id);
      state.agenda.confirmDeleteSlot = null;
      setToast('Horário removido.');
      return;
    }
    state.agenda.confirmDeleteSlot = id;
    render();
    return;
  }

  if (action === 'solic-tab') {
    state.solic.tab = el.dataset.tab;
    render();
    return;
  }

  if (action === 'move-request') {
    const id = el.dataset.id;
    const dir = Number(el.dataset.dir);
    const req = state.requests.find((r) => r.id === id);
    const idx = STAGES.findIndex((s) => s.key === req.status);
    const newIdx = idx + dir;
    if (newIdx >= 0 && newIdx < STAGES.length) {
      req.status = STAGES[newIdx].key;
      const stageLabel = STAGES[newIdx].label;
      addNotification('solicitante', `Sua solicitação ${req.id} mudou para "${stageLabel}".`, 'solicitacoes');
      setToast(`${req.id} atualizado para "${stageLabel}". Solicitante notificado.`);
      return;
    }
    render();
    return;
  }
}

function onSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const action = form.dataset.action;
  const data = Object.fromEntries(new FormData(form).entries());

  if (action === 'submit-booking') {
    const slotId = form.dataset.slot;
    const key = state.agenda.selectedDate;
    const slot = (state.availability[key] || []).find((s) => s.id === slotId);
    const pessoas = Math.max(1, Number(data.pessoas) || 1);
    if (pessoas > remaining(slot)) {
      setToast('Quantidade acima das vagas disponíveis.');
      return;
    }
    slot.booked.push({ nome: data.nome, celular: data.celular, pessoas });
    state.agenda.selectingSlot = null;
    addNotification('admin', `Novo agendamento de ${data.nome} em ${fmtShort(key)} (${slot.start}–${slot.end}).`, 'agenda');
    setToast('Agendamento solicitado com sucesso!');
    return;
  }

  if (action === 'submit-add-slot') {
    const key = state.agenda.selectedDate;
    if (!state.availability[key]) state.availability[key] = [];
    const newId = 's' + Date.now();
    state.availability[key].push({
      id: newId, start: data.start, end: data.end,
      capacity: Math.max(1, Number(data.capacity) || 1), booked: [],
    });
    state.agenda.adminAdding = false;
    addNotification('solicitante', `Novo horário disponível em ${fmtShort(key)} (${data.start}–${data.end}).`, 'agenda');
    setToast('Horário adicionado ao calendário.');
    return;
  }

  if (action === 'submit-request') {
    const idNum = state.nextReqNum++;
    const newId = 'SOL-' + String(idNum).padStart(3, '0');
    state.requests.unshift({
      id: newId,
      nome: data.nome, celular: data.celular, descricao: data.descricao,
      espec: data.espec || '', anexo: state.solic.fileName || '',
      status: 'recebido', criadoEm: new Date(),
    });
    state.solic.tab = 'kanban';
    state.solic.especNeeded = false;
    state.solic.fileName = '';
    addNotification('admin', `Nova solicitação recebida: ${newId} - ${data.nome}.`, 'solicitacoes');
    setToast('Solicitação enviada! Acompanhe no quadro.');
    return;
  }

  if (action === 'submit-admin-gate') {
    if (data.senha === ADMIN_PASSWORD) {
      state.role = 'admin';
      state.agenda.selectedDate = null;
      state.agenda.selectingSlot = null;
      state.agenda.adminAdding = false;
      state.agenda.confirmDeleteSlot = null;
      state.notifPanelOpen = false;
      state.adminGate.open = false;
      state.adminGate.error = null;
      if (state.screen === 'welcome') state.screen = 'home';
      render();
    } else {
      state.adminGate.error = 'Senha incorreta. Tente novamente.';
      render();
    }
    return;
  }

  if (action === 'submit-report') {
    const rel = state.relatorio;
    if (!rel.tipoAgendamentos && !rel.tipoSolicitacoes) {
      setToast('Selecione ao menos um tipo de dado.');
      return;
    }
    const tipos = [];
    if (rel.tipoAgendamentos) tipos.push('agendamentos');
    if (rel.tipoSolicitacoes) tipos.push('solicitacoes');
    const idNum = state.nextRelNum++;
    const newId = 'REL-' + String(idNum).padStart(3, '0');
    state.reports.unshift({
      id: newId, inicio: rel.inicio, fim: rel.fim, destinatario: data.destinatario, tipos, enviadoEm: new Date(),
    });
    setToast(`Relatório ${newId} enviado para ${data.destinatario}.`);
    return;
  }
}

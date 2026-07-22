import { dateKey, addDays, startOfDay } from './utils.js';

// ---------------------------------------------------------------------------
// This module owns the single source of truth for the whole app: `state`.
// In a real implementation, the seed* functions below would be replaced by
// API calls (e.g. fetch('/api/availability'), fetch('/api/requests')), and
// the mutation helpers (addNotification, request/booking creation, etc.)
// would call the backend instead of mutating this in-memory object directly.
// ---------------------------------------------------------------------------

export const today = startOfDay(new Date());

function seedAvailability() {
  const av = {};
  const mk = (offset, slots) => { av[dateKey(addDays(today, offset))] = slots; };
  mk(1, [
    { id: 'a', start: '09:00', end: '11:00', capacity: 6, booked: [{ nome: 'Marcos Lima', celular: '71 99988-1122', pessoas: 2 }] },
    { id: 'b', start: '14:00', end: '16:00', capacity: 4, booked: [] },
  ]);
  mk(2, [
    { id: 'a', start: '10:00', end: '12:00', capacity: 4, booked: [{ nome: 'Ana Souza', celular: '71 98877-3344', pessoas: 4 }] },
  ]);
  mk(3, [
    { id: 'a', start: '09:00', end: '11:00', capacity: 6, booked: [] },
    { id: 'b', start: '13:00', end: '15:00', capacity: 6, booked: [{ nome: 'Beatriz Nunes', celular: '71 99711-5566', pessoas: 1 }] },
    { id: 'c', start: '15:30', end: '17:30', capacity: 4, booked: [] },
  ]);
  mk(6, [{ id: 'a', start: '09:00', end: '12:00', capacity: 8, booked: [] }]);
  mk(8, [
    { id: 'a', start: '09:00', end: '11:00', capacity: 5, booked: [] },
    { id: 'b', start: '11:00', end: '13:00', capacity: 5, booked: [] },
  ]);
  mk(10, [{ id: 'a', start: '14:00', end: '17:00', capacity: 6, booked: [{ nome: 'João Prado', celular: '71 99222-8899', pessoas: 3 }] }]);
  return av;
}

function seedRequests() {
  return [
    { id: 'SOL-006', nome: 'Camila Torres', celular: '71 99654-1290', descricao: 'Impressão 3D de suporte para protótipo de embalagem sustentável.', espec: 'Filamento PLA, escala 1:1, altura aprox. 12cm.', anexo: 'suporte_v2.stl', status: 'recebido', criadoEm: addDays(today, 0) },
    { id: 'SOL-005', nome: 'Rafael Dias', celular: '71 99887-4321', descricao: 'Corte a laser em MDF 3mm para peças de maquete arquitetônica.', espec: '', anexo: 'maquete_pecas.dxf', status: 'analise', criadoEm: addDays(today, -1) },
    { id: 'SOL-004', nome: 'Juliana Farias', celular: '71 98123-6547', descricao: 'Uso da bancada de eletrônica para montagem de protótipo com Arduino.', espec: 'Necessário multímetro e fonte 5V/12V.', anexo: '', status: 'analise', criadoEm: addDays(today, -2) },
    { id: 'SOL-003', nome: 'Pedro Almeida', celular: '71 99456-7788', descricao: 'Gravação em MDF de logotipo para projeto de extensão universitária.', espec: 'Arquivo vetorial em anexo, profundidade leve.', anexo: 'logo_extensao.svg', status: 'fazendo', criadoEm: addDays(today, -3) },
    { id: 'SOL-002', nome: 'Larissa Matos', celular: '71 99321-0099', descricao: 'Prototipagem de caixa modular impressa em 3D para sensor ambiental.', espec: '', anexo: 'caixa_modular.stl', status: 'concluido', criadoEm: addDays(today, -5) },
    { id: 'SOL-001', nome: 'Diego Fontes', celular: '71 98765-4321', descricao: 'Corte a laser de acrílico para peça de sinalização do laboratório.', espec: 'Acrílico 4mm, cor fumê.', anexo: 'sinalizacao.pdf', status: 'concluido', criadoEm: addDays(today, -7) },
  ];
}

export const state = {
  role: 'solicitante', // 'solicitante' | 'admin'
  screen: 'welcome', // 'welcome' | 'home' | 'agenda' | 'solicitacoes' | 'relatorios'

  agenda: {
    monthCursor: new Date(today.getFullYear(), today.getMonth(), 1),
    selectedDate: null,
    selectingSlot: null,
    adminAdding: false,
    confirmDeleteSlot: null,
  },

  solic: { tab: 'kanban', especNeeded: false, fileName: '' },

  availability: seedAvailability(),
  requests: seedRequests(),
  nextReqNum: 7,

  toast: null,

  notifications: [
    { id: 'n1', role: 'solicitante', text: 'Sua solicitação SOL-003 mudou para "Fazendo".', time: addDays(today, -1), read: false, screen: 'solicitacoes' },
    { id: 'n2', role: 'admin', text: 'Nova solicitação recebida: SOL-006 - Camila Torres.', time: addDays(today, 0), read: false, screen: 'solicitacoes' },
  ],
  notifPanelOpen: false,

  adminGate: { open: false, error: null },

  relatorio: {
    inicio: dateKey(addDays(today, -7)),
    fim: dateKey(today),
    tipoAgendamentos: true,
    tipoSolicitacoes: true,
  },
  reports: [
    { id: 'REL-001', inicio: dateKey(addDays(today, -14)), fim: dateKey(addDays(today, -8)), destinatario: 'coordenacao@labmaker.edu.br', tipos: ['agendamentos', 'solicitacoes'], enviadoEm: addDays(today, -7) },
  ],
  nextRelNum: 2,
};

let notifSeq = 100;

/** Adds an in-app notification for a given role ('solicitante' | 'admin'). */
export function addNotification(role, text, screen) {
  state.notifications.unshift({ id: 'n' + notifSeq++, role, text, time: new Date(), read: false, screen: screen || null });
}

export function unreadCount(role) {
  return state.notifications.filter((n) => n.role === role && !n.read).length;
}

/** Aggregates bookings/requests within an inclusive [inicio, fim] date-key range. */
export function computeReportStats(inicio, fim) {
  let reservas = 0;
  let pessoas = 0;
  Object.keys(state.availability).forEach((key) => {
    if (key >= inicio && key <= fim) {
      state.availability[key].forEach((slot) => {
        reservas += slot.booked.length;
        pessoas += slot.booked.reduce((s, b) => s + b.pessoas, 0);
      });
    }
  });

  const porStatus = { recebido: 0, analise: 0, fazendo: 0, concluido: 0 };
  let totalSolic = 0;
  state.requests.forEach((r) => {
    const key = dateKey(r.criadoEm);
    if (key >= inicio && key <= fim) {
      porStatus[r.status]++;
      totalSolic++;
    }
  });

  return { reservas, pessoas, totalSolic, porStatus };
}

// Static, non-mutating reference data used throughout the app.

export const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

// Kanban stages, in flow order. `c`/`cs` are CSS custom property names
// (defined in css/styles.css) used for the stage color and its soft/background variant.
export const STAGES = [
  { key: 'recebido', label: 'Recebido', c: '--c-recebido', cs: '--c-recebido-soft' },
  { key: 'analise', label: 'Análise', c: '--c-analise', cs: '--c-analise-soft' },
  { key: 'fazendo', label: 'Fazendo', c: '--c-fazendo', cs: '--c-fazendo-soft' },
  { key: 'concluido', label: 'Concluído', c: '--c-concluido', cs: '--c-concluido-soft' },
];

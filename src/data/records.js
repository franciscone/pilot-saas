export const DATA_SOURCES = ['Prater', 'Keeta', 'iFood', 'Getnet', 'Rede'];

export const SOURCE_COLORS = {
  Prater: '#278c83',
  Keeta: '#d59a45',
  iFood: '#d56e58',
  Getnet: '#4d6a9c',
  Rede: '#6b78ad',
};

// Dados fictícios para validar interface e fluxos. Nenhuma integração está conectada.
export const initialRecords = [
  {
    id: 'g-27451', date: '2026-11-27', source: 'Getnet', ref: '008451', kind: 'Crédito',
    expected: 2140, found: 2140, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93521', bankDate: '27/11/2026', matchRule: 'NSU + CNPJ + valor líquido',
    note: 'Correspondência exata entre a parcela da adquirente e o crédito identificado no extrato.',
  },
  {
    id: 'r-771204', date: '2026-11-27', source: 'Rede', ref: '771204', kind: 'Débito',
    expected: 1320, found: 1320, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93518', bankDate: '27/11/2026', matchRule: 'NSU + valor + data de liquidação',
    note: 'Valor e referência compatíveis com o crédito bancário.',
  },
  {
    id: 'k-271126', date: '2026-11-27', source: 'Keeta', ref: 'REP-271126', kind: 'Repasse',
    expected: 1780, found: 1780, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93510', bankDate: '27/11/2026', matchRule: 'Identificador do repasse + valor líquido',
    note: 'Repasse localizado integralmente no registro bancário.',
  },
  {
    id: 'g-8392', date: '2026-11-26', source: 'Getnet', ref: '008392', kind: 'Crédito',
    expected: 2300, found: 2300, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93488', bankDate: '26/11/2026', matchRule: 'NSU + CNPJ + valor líquido', note: 'Correspondência exata.',
  },
  {
    id: 'r-771180', date: '2026-11-26', source: 'Rede', ref: '771180', kind: 'Débito',
    expected: 1420, found: 1420, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93479', bankDate: '26/11/2026', matchRule: 'NSU + valor + data de liquidação', note: 'Correspondência exata.',
  },
  {
    id: 'ifood-261126', date: '2026-11-26', source: 'iFood', ref: 'REP-261126', kind: 'Repasse',
    expected: 1150, found: 670, waiting: 0, exception: 480, status: 'discrepancy',
    bankRef: 'EXTR-93472', bankDate: '26/11/2026', matchRule: 'Referência do repasse + valor identificado',
    note: 'Foi localizado um crédito parcial de R$ 670,00. Permanecem R$ 480,00 de diferença. O sistema não deve encerrar esta conciliação automaticamente.',
    nextStep: 'Conferir composição do repasse, taxas, ajustes e possíveis pagamentos complementares.',
  },
  {
    id: 'pr-8310', date: '2026-11-25', source: 'Prater', ref: '008310', kind: 'Crédito',
    expected: 2080, found: 2080, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93431', bankDate: '25/11/2026', matchRule: 'NSU + CNPJ + valor líquido', note: 'Correspondência exata.',
  },
  {
    id: 'r-771092', date: '2026-11-25', source: 'Rede', ref: '771092', kind: 'Débito',
    expected: 1240, found: 1240, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93425', bankDate: '25/11/2026', matchRule: 'NSU + valor + data de liquidação', note: 'Correspondência exata.',
  },
  {
    id: 'keeta-251126', date: '2026-11-25', source: 'Keeta', ref: 'REP-251126', kind: 'Repasse',
    expected: 800, found: 400, waiting: 400, exception: 0, status: 'awaiting',
    bankRef: 'EXTR-93418', bankDate: '25/11/2026', matchRule: 'Identificador do repasse + valor parcial',
    note: 'R$ 400,00 já foram identificados. O saldo de R$ 400,00 permanece dentro do prazo de liquidação previsto para 28/11/2026.',
    nextStep: 'Aguardar o prazo de liquidação. Reprocessar automaticamente após a próxima sincronização.',
  },
  {
    id: 'g-8251', date: '2026-11-24', source: 'Getnet', ref: '008251', kind: 'Crédito',
    expected: 1930, found: 1930, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93392', bankDate: '24/11/2026', matchRule: 'NSU + CNPJ + valor líquido', note: 'Correspondência exata.',
  },
  {
    id: 'pr-771021', date: '2026-11-24', source: 'Prater', ref: '771021', kind: 'Débito',
    expected: 1100, found: 1100, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93385', bankDate: '24/11/2026', matchRule: 'NSU + valor + data de liquidação', note: 'Correspondência exata.',
  },
  {
    id: 'ifood-241126', date: '2026-11-24', source: 'iFood', ref: 'REP-241126', kind: 'Repasse',
    expected: 1200, found: 1200, waiting: 0, exception: 0, status: 'done',
    bankRef: 'EXTR-93377', bankDate: '24/11/2026', matchRule: 'Identificador do repasse + valor líquido',
    note: 'Repasse localizado integralmente.',
  },
];

export const COMPANY_OPTIONS = [
  'MEI MEI CULINÁRIA ASIÁTICA · 12.345.678/0001-90',
  'MEI MEI CULINÁRIA ASIÁTICA · Unidade 2 · 12.345.678/0002-70',
];

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Todas' },
  { value: 'done', label: 'Conciliado' },
  { value: 'awaiting', label: 'Aguardando liquidação' },
  { value: 'discrepancy', label: 'Divergência' },
  { value: 'notfound', label: 'Não localizado' },
  { value: 'duplicate', label: 'Possível duplicidade' },
  { value: 'canceled', label: 'Cancelado / estornado' },
];

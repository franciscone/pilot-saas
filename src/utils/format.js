export const formatBRL = (value) =>
  Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const remaining = (record) => Math.max(0, record.expected - record.found);

export const getTotals = (records) => {
  const expected = records.reduce((sum, record) => sum + (Number(record.expected) || 0), 0);
  const matched = records.reduce((sum, record) => sum + (Number(record.found) || 0), 0);
  const waiting = records.reduce((sum, record) => sum + (Number(record.waiting) || 0), 0);
  const exceptions = records.reduce((sum, record) => sum + (Number(record.exception) || 0), 0);
  return { expected, matched, waiting, exceptions, rate: expected ? (matched / expected) * 100 : 0 };
};

export const toDate = (dateKey) => {
  if (!dateKey) return null;
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const formatLongDate = (key) => toDate(key)?.toLocaleDateString('pt-BR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}) || 'Selecione um dia';

export const formatMonth = (key) => {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

export const formatDateTime = (date) => `${date.toLocaleDateString('pt-BR')} · ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

export const isException = (record) => record.exception > 0 || ['discrepancy', 'notfound', 'duplicate', 'canceled'].includes(record.status);

export const statusLabel = (status) => ({
  done: 'Conciliado',
  awaiting: 'Aguardando liquidação',
  discrepancy: 'Divergência',
  notfound: 'Não localizado',
  duplicate: 'Duplicado',
  canceled: 'Cancelado',
  partial: 'Parcial',
}[status] || 'Em análise');

export const statusDescription = (status) => ({
  done: 'Conciliado automaticamente',
  awaiting: 'Aguardando liquidação',
  discrepancy: 'Divergência para análise',
  notfound: 'Correspondência não localizada',
  duplicate: 'Possível duplicidade',
  canceled: 'Cancelado / estornado',
}[status] || 'Correspondência parcial');

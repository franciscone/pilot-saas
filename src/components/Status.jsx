import { statusLabel } from '../utils/format';

export function RowStatus({ record }) {
  const status = record.status === 'done'
    ? 'done'
    : record.status === 'awaiting'
      ? 'awaiting'
      : ['discrepancy', 'notfound', 'duplicate'].includes(record.status)
        ? 'exception'
        : 'reviewed';

  return (
    <span className="row-status-group">
      <span className={`row-status ${status}`}>{statusLabel(record.status)}</span>
      {record.reviewed && <span className="reviewed-tag">Revisado</span>}
    </span>
  );
}

export function StatusLegend() {
  return (
    <div className="status-legend">
      <span className="badge done">Conciliado</span>
      <span className="badge awaiting">Aguardando liquidação</span>
      <span className="badge attention">Parcial</span>
      <span className="badge exception">Divergência</span>
      <span className="badge neutral">Não localizado</span>
      <span className="badge neutral">Duplicado</span>
      <span className="badge neutral">Cancelado / estornado</span>
    </div>
  );
}

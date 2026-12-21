import { SOURCE_COLORS } from '../data/records';
import { formatBRL, remaining } from '../utils/format';
import { RowStatus } from './Status';

function SourceName({ source }) {
  return (
    <span className="source">
      <i className="source-dot" style={{ background: SOURCE_COLORS[source] || '#8795aa' }} />
      {source}
    </span>
  );
}

export function DayTransactionsTable({ records, onDetails }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Origem</th><th>Referência</th><th>Tipo</th>
            <th className="amount">Esperado</th><th className="amount">Conciliado</th>
            <th className="amount">Em aberto</th><th>Status</th><th aria-label="Detalhes" />
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td data-label="Origem"><SourceName source={record.source} /></td>
              <td data-label="Referência"><span className="ref">{record.ref}</span></td>
              <td data-label="Tipo">{record.kind}</td>
              <td data-label="Esperado" className="amount">{formatBRL(record.expected)}</td>
              <td data-label="Conciliado" className="amount">{formatBRL(record.found)}</td>
              <td data-label="Em aberto" className={`amount ${remaining(record) > 0 ? 'diff' : ''}`}>
                {remaining(record) > 0 ? formatBRL(remaining(record)) : '—'}
              </td>
              <td data-label="Status"><RowStatus record={record} /></td>
              <td data-label="Detalhes">
                <button className="row-action" type="button" onClick={() => onDetails(record.id)}>Ver detalhes</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AllTransactionsTable({ records, onDetails }) {
  if (!records.length) return <EmptyState title="Nenhum movimento encontrado" description="Altere os filtros para visualizar outros lançamentos." />;
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <article className="day-group all-transactions-card">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Data</th><th>Origem</th><th>Referência</th><th>Tipo</th>
              <th className="amount">Esperado</th><th className="amount">Conciliado</th>
              <th className="amount">Em aberto</th><th>Status</th><th aria-label="Detalhes" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((record) => (
              <tr key={record.id}>
                <td data-label="Data">{record.date.split('-').reverse().join('/')}</td>
                <td data-label="Origem"><SourceName source={record.source} /></td>
                <td data-label="Referência">{record.ref}</td>
                <td data-label="Tipo">{record.kind}</td>
                <td data-label="Esperado" className="amount">{formatBRL(record.expected)}</td>
                <td data-label="Conciliado" className="amount">{formatBRL(record.found)}</td>
                <td data-label="Em aberto" className="amount">{remaining(record) > 0 ? formatBRL(remaining(record)) : '—'}</td>
                <td data-label="Status"><RowStatus record={record} /></td>
                <td data-label="Detalhes"><button className="row-action" type="button" onClick={() => onDetails(record.id)}>Detalhes</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export function EmptyState({ title, description }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      {description}
    </div>
  );
}

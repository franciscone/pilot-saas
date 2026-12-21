import { formatBRL, remaining } from '../utils/format';

export default function ExceptionsList({ records, onDetails }) {
  const pending = records.filter((record) => record.exception > 0 || ['notfound', 'duplicate', 'canceled'].includes(record.status));

  if (!pending.length) {
    return <div className="empty"><strong>Nenhuma exceção encontrada</strong>As movimentações deste filtro não apresentam diferenças que exijam análise.</div>;
  }

  return (
    <div className="exception-list">
      {pending.map((record) => (
        <article className="exception-card" key={record.id}>
          <div className="exception-top">
            <strong>{record.source} · {record.ref}</strong>
            <span className="badge exception">{record.status === 'discrepancy' ? 'Divergência' : 'Requer análise'}</span>
            <span className="exception-date">{record.date.split('-').reverse().join('/')}</span>
          </div>
          <p className="exception-desc">{record.note || 'O sistema não encontrou uma correspondência segura para este lançamento.'}</p>
          <div className="exception-values">
            <div><small>Valor esperado</small><strong>{formatBRL(record.expected)}</strong></div>
            <div><small>Valor conciliado</small><strong>{formatBRL(record.found)}</strong></div>
            <div><small>Diferença</small><strong className="exception-difference">{formatBRL(record.exception || remaining(record))}</strong></div>
          </div>
          <div className="exception-actions">
            {record.reviewed && <span className="reviewed-note">✓ Análise registrada</span>}
            <button className="btn" type="button" onClick={() => onDetails(record.id)}>Ver correspondência</button>
            <button className="btn primary" type="button" onClick={() => onDetails(record.id)}>Analisar</button>
          </div>
        </article>
      ))}
    </div>
  );
}

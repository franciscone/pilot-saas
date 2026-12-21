import { useEffect, useRef } from 'react';
import { formatBRL, remaining, statusDescription } from '../utils/format';

function DetailField({ label, children }) {
  return <div className="detail-field"><small>{label}</small><strong>{children}</strong></div>;
}

export default function DetailDialog({ record, onClose, onMarkReviewed }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (record && !dialog.open) dialog.showModal();
    if (!record && dialog.open) dialog.close();
  }, [record]);

  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog
      className="detail-dialog"
      ref={dialogRef}
      aria-labelledby="detailTitle"
      onCancel={handleCancel}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {record && (
        <>
          <div className="detail-head">
            <div className="detail-head-copy">
              <h2 id="detailTitle">{record.source} · {record.kind}</h2>
              <p>{record.date.split('-').reverse().join('/')} · Referência {record.ref}</p>
            </div>
            <button className="detail-close" type="button" onClick={onClose} aria-label="Fechar">×</button>
          </div>
          <div className="detail-body">
            <div className="detail-grid">
              <DetailField label="Valor esperado">{formatBRL(record.expected)}</DetailField>
              <DetailField label="Valor conciliado">{formatBRL(record.found)}</DetailField>
              <DetailField label="Valor em aberto">{formatBRL(remaining(record))}</DetailField>
              <DetailField label="Situação">{statusDescription(record.status)}</DetailField>
            </div>

            <div className="detail-section-title">Registros correspondentes</div>
            <div className="detail-grid">
              <DetailField label="Origem">{record.source} · {record.ref}</DetailField>
              <DetailField label="Lançamento bancário">{record.bankRef || 'Não localizado'}</DetailField>
              <DetailField label="Data identificada">{record.bankDate || '—'}</DetailField>
              <DetailField label="Valor identificado">{formatBRL(record.found)}</DetailField>
            </div>

            <div className="detail-section-title">Regra de correspondência</div>
            <div className="detail-explanation">
              <strong className="detail-emphasis">{record.matchRule || 'Análise manual necessária'}</strong>
              <p>{record.note || 'Não foi encontrada correspondência suficiente para conciliação automática.'}</p>
              {record.nextStep && <p><strong>Próxima ação:</strong> {record.nextStep}</p>}
            </div>

            <div className="detail-section-title">Rastreabilidade</div>
            <div className="detail-explanation">
              Registro recebido → dados padronizados → tentativa de correspondência → classificação: <strong>{statusDescription(record.status)}</strong>.{' '}
              {record.reviewed
                ? 'Uma análise manual já foi registrada nesta demonstração.'
                : 'A justificativa da classificação fica associada ao lançamento.'}
            </div>
          </div>
          <div className="detail-footer">
            <small>
              {record.reviewed
                ? 'Análise já registrada nesta demonstração.'
                : 'Ação demonstrativa: registra que o item foi revisado, sem alterar sua situação financeira.'}
            </small>
            <div className="detail-footer-actions">
              <button className="btn" type="button" onClick={onClose}>Fechar</button>
              <button
                className="btn primary"
                type="button"
                onClick={() => onMarkReviewed(record.id)}
                disabled={Boolean(record.reviewed)}
              >
                {record.reviewed ? 'Análise registrada' : 'Registrar análise'}
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

import { DATA_SOURCES, SOURCE_COLORS } from '../data/records';
import { formatBRL } from '../utils/format';

const sum = (items, key) => items.reduce((total, item) => total + (Number(item[key]) || 0), 0);

function formatShortDate(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).replace('.', '');
}

function formatPeriod(records) {
  if (!records.length) return 'Sem movimentações no período';
  const dates = records.map((record) => record.date).sort();
  const first = formatShortDate(dates[0]);
  const last = formatShortDate(dates[dates.length - 1]);
  return first === last ? first : `${first} – ${last}`;
}

function KpiCard({ label, value, note, tone = 'default', icon }) {
  return (
    <article className={`overview-kpi ${tone}`}>
      <div className="overview-kpi-top">
        <span>{label}</span>
        <span className="overview-kpi-icon" aria-hidden="true">{icon}</span>
      </div>
      <strong className="overview-kpi-value">{value}</strong>
      <span className="overview-kpi-note">{note}</span>
    </article>
  );
}

function DailyMovement({ records }) {
  const byDay = [...new Set(records.map((record) => record.date))]
    .sort()
    .map((date) => {
      const dayRecords = records.filter((record) => record.date === date);
      return {
        date,
        expected: sum(dayRecords, 'expected'),
        reconciled: sum(dayRecords.filter((record) => record.status === 'done'), 'found'),
      };
    });
  const maxValue = Math.max(...byDay.map((day) => day.expected), 1);

  return (
    <section className="overview-card movement-card">
      <div className="overview-card-heading">
        <div>
          <h2>Movimentação diária</h2>
          <p>Valores esperados e integralmente conciliados</p>
        </div>
        <span className="overview-period">{formatPeriod(records)}</span>
      </div>
      {byDay.length ? (
        <>
          <div className="movement-chart" role="img" aria-label="Comparação diária entre valores esperados e integralmente conciliados">
            {byDay.map((day) => (
              <div className="movement-column" key={day.date}>
                <div className="movement-bars">
                  <div className="movement-bar-track">
                    <div className="movement-bar expected" style={{ height: `${Math.max(4, (day.expected / maxValue) * 100)}%` }} />
                  </div>
                  <div className="movement-bar-track">
                    <div className="movement-bar reconciled" style={{ height: `${Math.max(4, (day.reconciled / maxValue) * 100)}%` }} />
                  </div>
                </div>
                <span className="movement-day-label">{formatShortDate(day.date)}</span>
                <span className="movement-day-total">{formatBRL(day.expected)}</span>
              </div>
            ))}
          </div>
          <div className="overview-legend">
            <span><i className="legend-swatch expected" /> Valor esperado</span>
            <span><i className="legend-swatch reconciled" /> Conciliado integralmente</span>
          </div>
        </>
      ) : (
        <div className="overview-empty">Não há movimentações para apresentar.</div>
      )}
    </section>
  );
}

function StatusOverview({ records, reconciledCount, awaitingCount, exceptionCount }) {
  const total = records.length || 1;
  const segments = [
    { label: 'Conciliados', count: reconciledCount, tone: 'done' },
    { label: 'Aguardando liquidação', count: awaitingCount, tone: 'awaiting' },
    { label: 'Com exceção', count: exceptionCount, tone: 'exception' },
  ];

  return (
    <section className="overview-card status-overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Situação dos lançamentos</h2>
          <p>Distribuição por quantidade de registros</p>
        </div>
        <span className="overview-total-count">{records.length} <small>lançamentos</small></span>
      </div>
      <div className="status-stacked-bar" aria-label={segments.map((item) => `${item.label}: ${item.count}`).join('; ')}>
        {segments.map((item) => (
          item.count > 0 && <span key={item.tone} className={`status-segment ${item.tone}`} style={{ width: `${(item.count / total) * 100}%` }} />
        ))}
      </div>
      <div className="status-breakdown">
        {segments.map((item) => (
          <div className="status-breakdown-row" key={item.tone}>
            <span className={`status-indicator ${item.tone}`} />
            <span className="status-breakdown-label">{item.label}</span>
            <strong>{item.count}</strong>
            <small>{((item.count / total) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function SourceOverview({ records }) {
  const sourceRows = DATA_SOURCES.map((source) => {
    const items = records.filter((record) => record.source === source);
    return {
      source,
      count: items.length,
      expected: sum(items, 'expected'),
      exceptions: sum(items, 'exception'),
      waiting: sum(items, 'waiting'),
    };
  });
  const maxExpected = Math.max(...sourceRows.map((row) => row.expected), 1);

  return (
    <section className="overview-card source-overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Desempenho por fonte</h2>
          <p>Volume de movimentações por origem</p>
        </div>
        <span className="overview-period">{DATA_SOURCES.length} fontes</span>
      </div>
      <div className="source-overview-list">
        {sourceRows.map((row) => (
          <div className="source-overview-row" key={row.source}>
            <div className="source-overview-meta">
              <span className="source-overview-name"><i style={{ background: SOURCE_COLORS[row.source] }} />{row.source}</span>
              <span className="source-overview-count">{row.count} {row.count === 1 ? 'lançamento' : 'lançamentos'}</span>
              <strong>{formatBRL(row.expected)}</strong>
            </div>
            <div className="source-overview-track">
              <span style={{ width: `${(row.expected / maxExpected) * 100}%`, background: SOURCE_COLORS[row.source] }} />
            </div>
            {(row.exceptions > 0 || row.waiting > 0) && (
              <div className="source-overview-note">
                {row.exceptions > 0 && <span className="source-note-exception">{formatBRL(row.exceptions)} em divergência</span>}
                {row.waiting > 0 && <span className="source-note-awaiting">{formatBRL(row.waiting)} aguardando</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function AttentionList({ records, onOpenExceptions }) {
  const attentionItems = records
    .filter((record) => record.status !== 'done')
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="overview-card attention-card">
      <div className="overview-card-heading">
        <div>
          <h2>Pontos de atenção</h2>
          <p>Lançamentos que ainda não foram concluídos</p>
        </div>
        <button className="overview-text-action" type="button" onClick={onOpenExceptions}>Ver exceções</button>
      </div>
      {attentionItems.length ? (
        <div className="attention-list">
          {attentionItems.map((record) => {
            const isWaiting = record.status === 'awaiting';
            const outstanding = Math.max(0, record.expected - record.found);
            return (
              <div className="attention-row" key={record.id}>
                <span className={`attention-icon ${isWaiting ? 'awaiting' : 'exception'}`}>{isWaiting ? '◷' : '!'}</span>
                <div className="attention-copy">
                  <strong>{record.source} · {record.ref}</strong>
                  <span>{isWaiting ? 'Aguardando liquidação' : 'Divergência para análise'} · {formatShortDate(record.date)}</span>
                </div>
                <strong className={`attention-value ${isWaiting ? 'awaiting' : 'exception'}`}>{formatBRL(outstanding)}</strong>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overview-empty">Nenhum ponto de atenção neste conjunto de dados.</div>
      )}
      <p className="overview-disclaimer">A lista é calculada a partir dos registros demonstrativos disponíveis.</p>
    </section>
  );
}

function AutomationOverview({ lastSync, activity, onOpenReconciliation }) {
  return (
    <section className="overview-card automation-overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Rotina de conciliação</h2>
          <p>Visão operacional das fontes e da última execução simulada</p>
        </div>
        <span className="overview-demo-label">Demonstrativo</span>
      </div>
      <div className="automation-overview-sync">
        <span>Última sincronização registrada</span>
        <strong>{lastSync}</strong>
      </div>
      <div className="automation-overview-sources">
        {DATA_SOURCES.map((source) => (
          <span className="automation-source-pill" key={source}>
            <i style={{ background: SOURCE_COLORS[source] }} />{source}
          </span>
        ))}
      </div>
      <div className="automation-overview-activity">
        <strong>Resumo da última execução</strong>
        {activity.slice(0, 3).map((entry, index) => (
          <div className="automation-activity-row" key={`${entry.title}-${index}`}>
            <span>{entry.icon}</span>
            <div><b>{entry.title}</b><small>{entry.description}</small></div>
          </div>
        ))}
      </div>
      <button className="btn overview-open-button" type="button" onClick={onOpenReconciliation}>Abrir módulo de conciliação <span aria-hidden="true">→</span></button>
    </section>
  );
}

export default function OverviewDashboard({ records, lastSync, activity, onOpenReconciliation, onOpenExceptions, onExport }) {
  const expected = sum(records, 'expected');
  const doneRecords = records.filter((record) => record.status === 'done');
  const waitingRecords = records.filter((record) => record.status === 'awaiting');
  const exceptionRecords = records.filter((record) => ['discrepancy', 'notfound', 'duplicate', 'canceled'].includes(record.status) || record.exception > 0);
  const reconciledValue = sum(doneRecords, 'found');
  const waitingValue = sum(records, 'waiting');
  const exceptionValue = sum(records, 'exception');
  const reconciledRate = expected ? (reconciledValue / expected) * 100 : 0;

  return (
    <div className="overview-dashboard">
      <div className="overview-context-row">
        <div>
          <span className="overview-context-label">MÓDULO ATIVO</span>
          <strong>Conciliação financeira</strong>
          <span className="overview-context-description">Consolidado dos registros disponíveis · {formatPeriod(records)}</span>
        </div>
        <button className="btn primary" type="button" onClick={onOpenReconciliation}>Acessar conciliação <span aria-hidden="true">→</span></button>
      </div>

      <section className="overview-kpis" aria-label="Indicadores consolidados da conciliação">
        <KpiCard label="Valor esperado" value={formatBRL(expected)} note={`${records.length} lançamentos no conjunto demonstrativo`} icon="R$" />
        <KpiCard label="Conciliado integralmente" value={formatBRL(reconciledValue)} note={`${reconciledRate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do valor esperado`} tone="good" icon="✓" />
        <KpiCard label="Aguardando liquidação" value={formatBRL(waitingValue)} note={`${waitingRecords.length} ${waitingRecords.length === 1 ? 'lançamento' : 'lançamentos'} com saldo pendente`} tone="warning" icon="◷" />
        <KpiCard label="Exceções em aberto" value={formatBRL(exceptionValue)} note={`${exceptionRecords.length} ${exceptionRecords.length === 1 ? 'lançamento requer' : 'lançamentos requerem'} análise`} tone="danger" icon="!" />
      </section>

      <div className="overview-grid overview-grid-primary">
        <DailyMovement records={records} />
        <StatusOverview
          records={records}
          reconciledCount={doneRecords.length}
          awaitingCount={waitingRecords.length}
          exceptionCount={exceptionRecords.length}
        />
      </div>

      <div className="overview-grid overview-grid-secondary">
        <SourceOverview records={records} />
        <AttentionList records={records} onOpenExceptions={onOpenExceptions} />
      </div>

      <AutomationOverview lastSync={lastSync} activity={activity} onOpenReconciliation={onOpenReconciliation} />
      <p className="overview-footnote">Os indicadores desta versão utilizam dados fictícios para demonstração. Nenhuma fonte externa está conectada.</p>
      <button className="overview-export-link" type="button" onClick={onExport}>Exportar registros demonstrativos</button>
    </div>
  );
}

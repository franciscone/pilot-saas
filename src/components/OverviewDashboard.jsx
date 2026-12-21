import { DATA_SOURCES, SOURCE_COLORS } from '../data/records';
import { formatBRL, remaining } from '../utils/format';

const sum = (items, key) => items.reduce((total, item) => total + (Number(item[key]) || 0), 0);
const percent = (value, total) => total > 0 ? (value / total) * 100 : 0;
const formatPercent = (value) => `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
const isComplete = (record) => record.status === 'done';
const isWaiting = (record) => record.status === 'awaiting';
const isException = (record) => !isComplete(record) && !isWaiting(record);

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

function KpiCard({ label, value, note, tone = 'default', icon, formula }) {
  return (
    <article className={`overview-kpi ${tone}`} title={formula}>
      <div className="overview-kpi-top">
        <span>{label}</span>
        <span className="overview-kpi-icon" aria-hidden="true">{icon}</span>
      </div>
      <strong className="overview-kpi-value">{value}</strong>
      <span className="overview-kpi-note">{note}</span>
    </article>
  );
}

function MiniMetric({ label, value, note, tone = 'default' }) {
  return (
    <article className={`overview-mini-metric ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function ValueCoverage({ expected, identified, completedValue }) {
  const identifiedRate = percent(identified, expected);
  const completedRate = percent(completedValue, expected);

  return (
    <section className="overview-card coverage-card">
      <div className="overview-card-heading">
        <div>
          <h2>Cobertura financeira</h2>
          <p>Quanto do valor previsto já foi localizado e quanto foi concluído integralmente</p>
        </div>
        <span className="overview-period">Base em valor</span>
      </div>
      <div className="coverage-summary">
        <strong>{formatPercent(identifiedRate)}</strong>
        <span>do valor esperado identificado</span>
      </div>
      <div className="coverage-track" role="img" aria-label={`${formatPercent(identifiedRate)} do valor esperado identificado`}>
        <span className="coverage-identified" style={{ width: `${Math.min(100, identifiedRate)}%` }} />
        <span className="coverage-completed" style={{ width: `${Math.min(100, completedRate)}%` }} />
      </div>
      <div className="coverage-legend">
        <span><i className="coverage-dot identified" /> Identificado: <b>{formatBRL(identified)}</b></span>
        <span><i className="coverage-dot completed" /> Concluído integralmente: <b>{formatBRL(completedValue)}</b></span>
        <span><i className="coverage-dot open" /> Não identificado: <b>{formatBRL(Math.max(0, expected - identified))}</b></span>
      </div>
      <p className="coverage-footnote">O valor identificado inclui correspondências integrais e parciais. Concluído integralmente considera apenas lançamentos com situação conciliada.</p>
    </section>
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
        identified: sum(dayRecords, 'found'),
      };
    });
  const maxValue = Math.max(...byDay.map((day) => day.expected), 1);

  return (
    <section className="overview-card movement-card">
      <div className="overview-card-heading">
        <div>
          <h2>Movimentação diária</h2>
          <p>Valor previsto versus valor já identificado</p>
        </div>
        <span className="overview-period">{formatPeriod(records)}</span>
      </div>
      {byDay.length ? (
        <>
          <div className="movement-chart" role="img" aria-label="Comparação diária entre valores esperados e identificados">
            {byDay.map((day) => (
              <div className="movement-column" key={day.date}>
                <div className="movement-bars">
                  <div className="movement-bar-track">
                    <div className="movement-bar expected" style={{ height: `${Math.max(4, (day.expected / maxValue) * 100)}%` }} />
                  </div>
                  <div className="movement-bar-track">
                    <div className="movement-bar reconciled" style={{ height: `${Math.max(4, (day.identified / maxValue) * 100)}%` }} />
                  </div>
                </div>
                <span className="movement-day-label">{formatShortDate(day.date)}</span>
                <span className="movement-day-total">{formatBRL(day.expected)}</span>
              </div>
            ))}
          </div>
          <div className="overview-legend">
            <span><i className="legend-swatch expected" /> Valor esperado</span>
            <span><i className="legend-swatch reconciled" /> Valor identificado</span>
          </div>
        </>
      ) : (
        <div className="overview-empty">Não há movimentações para apresentar.</div>
      )}
    </section>
  );
}

function StatusOverview({ records }) {
  const groups = [
    { key: 'done', label: 'Conciliado integralmente', tone: 'done', items: records.filter(isComplete) },
    { key: 'awaiting', label: 'Aguardando liquidação', tone: 'awaiting', items: records.filter(isWaiting) },
    { key: 'exception', label: 'Exceções / divergências', tone: 'exception', items: records.filter(isException) },
  ].map((group) => ({
    ...group,
    count: group.items.length,
    expected: sum(group.items, 'expected'),
    open: group.items.reduce((total, item) => total + remaining(item), 0),
  }));
  const total = records.length || 1;

  return (
    <section className="overview-card status-overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Composição da carteira</h2>
          <p>Distribuição dos lançamentos por situação</p>
        </div>
        <span className="overview-total-count">{records.length} <small>lançamentos</small></span>
      </div>
      <div className="status-stacked-bar" aria-label={groups.map((item) => `${item.label}: ${item.count}`).join('; ')}>
        {groups.map((group) => (
          group.count > 0 && <span key={group.key} className={`status-segment ${group.tone}`} style={{ width: `${(group.count / total) * 100}%` }} />
        ))}
      </div>
      <div className="status-breakdown status-breakdown-financial">
        {groups.map((group) => (
          <div className="status-financial-row" key={group.key}>
            <div className="status-financial-label">
              <span className={`status-indicator ${group.tone}`} />
              <span>{group.label}</span>
              <b>{group.count}</b>
              <small>{formatPercent((group.count / total) * 100)}</small>
            </div>
            <div className="status-financial-values">
              <span>Previsto <strong>{formatBRL(group.expected)}</strong></span>
              <span>Em aberto <strong className={group.open > 0 ? group.tone : ''}>{formatBRL(group.open)}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SourceOverview({ records }) {
  const sourceRows = DATA_SOURCES.map((source) => {
    const items = records.filter((record) => record.source === source);
    const expected = sum(items, 'expected');
    const identified = sum(items, 'found');
    const open = items.reduce((total, item) => total + remaining(item), 0);
    return {
      source,
      count: items.length,
      expected,
      identified,
      open,
      coverage: percent(identified, expected),
      exceptions: items.filter(isException).length,
      waiting: items.filter(isWaiting).length,
    };
  });

  return (
    <section className="overview-card source-overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Desempenho por fonte</h2>
          <p>Volume, cobertura financeira e saldo em aberto por origem</p>
        </div>
        <span className="overview-period">{DATA_SOURCES.length} fontes</span>
      </div>
      <div className="source-kpi-table-wrap">
        <table className="source-kpi-table">
          <thead>
            <tr>
              <th>Fonte</th>
              <th className="numeric">Lançamentos</th>
              <th className="numeric">Valor previsto</th>
              <th className="numeric">Identificado</th>
              <th>Cobertura</th>
              <th className="numeric">Em aberto</th>
            </tr>
          </thead>
          <tbody>
            {sourceRows.map((row) => (
              <tr key={row.source}>
                <td><span className="source-kpi-name"><i style={{ background: SOURCE_COLORS[row.source] }} />{row.source}</span></td>
                <td className="numeric">{row.count}</td>
                <td className="numeric">{formatBRL(row.expected)}</td>
                <td className="numeric">{formatBRL(row.identified)}</td>
                <td>
                  <div className="source-kpi-coverage">
                    <strong>{formatPercent(row.coverage)}</strong>
                    <span className="source-kpi-track"><i style={{ width: `${Math.min(100, row.coverage)}%`, background: SOURCE_COLORS[row.source] }} /></span>
                  </div>
                </td>
                <td className={`numeric ${row.open > 0 ? 'source-kpi-open' : ''}`}>{formatBRL(row.open)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="source-kpi-cards">
        {sourceRows.map((row) => (
          <article className="source-kpi-mobile-card" key={row.source}>
            <div className="source-kpi-mobile-head">
              <span className="source-kpi-name"><i style={{ background: SOURCE_COLORS[row.source] }} />{row.source}</span>
              <small>{row.count} {row.count === 1 ? 'lançamento' : 'lançamentos'}</small>
            </div>
            <div className="source-kpi-mobile-coverage">
              <div><span>Cobertura financeira</span><strong>{formatPercent(row.coverage)}</strong></div>
              <span className="source-kpi-mobile-track"><i style={{ width: `${Math.min(100, row.coverage)}%`, background: SOURCE_COLORS[row.source] }} /></span>
            </div>
            <div className="source-kpi-mobile-stats">
              <div><small>Valor previsto</small><strong>{formatBRL(row.expected)}</strong></div>
              <div><small>Identificado</small><strong>{formatBRL(row.identified)}</strong></div>
              <div className="open"><small>Em aberto</small><strong>{formatBRL(row.open)}</strong></div>
            </div>
          </article>
        ))}
      </div>
      <p className="source-kpi-note">A cobertura por fonte é calculada pelo valor identificado dividido pelo valor previsto daquela origem.</p>
    </section>
  );
}

function AttentionList({ records, onOpenExceptions }) {
  const attentionItems = records
    .filter((record) => !isComplete(record))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="overview-card attention-card">
      <div className="overview-card-heading">
        <div>
          <h2>Pontos de atenção</h2>
          <p>Lançamentos que ainda possuem saldo em aberto</p>
        </div>
        <button className="overview-text-action" type="button" onClick={onOpenExceptions}>Ver exceções</button>
      </div>
      {attentionItems.length ? (
        <div className="attention-list">
          {attentionItems.map((record) => {
            const waiting = isWaiting(record);
            const outstanding = remaining(record);
            return (
              <div className="attention-row" key={record.id}>
                <span className={`attention-icon ${waiting ? 'awaiting' : 'exception'}`}>{waiting ? '◷' : '!'}</span>
                <div className="attention-copy">
                  <strong>{record.source} · {record.ref}</strong>
                  <span>{waiting ? 'Aguardando liquidação' : 'Divergência para análise'} · {formatShortDate(record.date)}</span>
                </div>
                <strong className={`attention-value ${waiting ? 'awaiting' : 'exception'}`}>{formatBRL(outstanding)}</strong>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overview-empty">Nenhum ponto de atenção neste conjunto de dados.</div>
      )}
      <p className="overview-disclaimer">O saldo considera a diferença entre o valor previsto e o valor identificado em cada lançamento.</p>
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
  const identified = sum(records, 'found');
  const completedRecords = records.filter(isComplete);
  const waitingRecords = records.filter(isWaiting);
  const exceptionRecords = records.filter(isException);
  const completedValue = sum(completedRecords, 'expected');
  const openValue = records.reduce((total, record) => total + remaining(record), 0);
  const waitingOpenValue = waitingRecords.reduce((total, record) => total + remaining(record), 0);
  const exceptionOpenValue = exceptionRecords.reduce((total, record) => total + remaining(record), 0);
  const identifiedRate = percent(identified, expected);
  const completedRate = percent(completedRecords.length, records.length);
  const pendingCount = records.length - completedRecords.length;
  const exceptionRate = percent(exceptionRecords.length, records.length);
  const averageTicket = records.length ? expected / records.length : 0;
  const averageOpenBalance = pendingCount ? openValue / pendingCount : 0;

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

      <section className="overview-section-block" aria-label="Indicadores financeiros principais">
        <div className="overview-section-heading">
          <div><span>VISÃO FINANCEIRA</span><h2>Resumo da conciliação</h2><p>Indicadores de valor, cobertura e conclusão dos lançamentos</p></div>
          <span className="overview-period">{records.length} registros · {formatPeriod(records)}</span>
        </div>
        <div className="overview-kpis overview-kpis-expanded">
          <KpiCard label="Valor esperado" value={formatBRL(expected)} note={`${records.length} lançamentos no período`} icon="R$" formula="Soma dos valores previstos em todos os lançamentos do período." />
          <KpiCard label="Valor identificado" value={formatBRL(identified)} note="Inclui correspondências integrais e parciais" tone="good" icon="✓" formula="Soma dos valores encontrados nas correspondências, incluindo valores parciais." />
          <KpiCard label="Cobertura financeira" value={formatPercent(identifiedRate)} note={`${formatBRL(identified)} identificados de ${formatBRL(expected)}`} tone="good" icon="%" formula="Valor identificado dividido pelo valor esperado. Mede cobertura em dinheiro, não conclusão integral." />
          <KpiCard label="Conciliações concluídas" value={`${completedRecords.length} / ${records.length}`} note={`${formatPercent(completedRate)} dos lançamentos concluídos integralmente`} tone="good" icon="✓" formula="Quantidade de lançamentos com status conciliado dividida pelo total de lançamentos." />
          <KpiCard label="Saldo não identificado" value={formatBRL(openValue)} note={`${formatPercent(percent(openValue, expected))} do valor esperado permanece em aberto`} tone="warning" icon="◷" formula="Soma da diferença entre valor esperado e valor identificado em todos os lançamentos." />
          <KpiCard label="Divergências em aberto" value={formatBRL(exceptionOpenValue)} note={`${exceptionRecords.length} ${exceptionRecords.length === 1 ? 'lançamento' : 'lançamentos'} com exceção`} tone="danger" icon="!" formula="Saldo ainda não identificado nos lançamentos classificados como exceção ou divergência." />
        </div>
      </section>

      <section className="overview-section-block overview-operational-block" aria-label="Indicadores operacionais">
        <div className="overview-section-heading compact">
          <div><span>EFICIÊNCIA OPERACIONAL</span><h2>Indicadores complementares</h2></div>
        </div>
        <div className="overview-mini-kpis">
          <MiniMetric label="Ticket médio esperado" value={formatBRL(averageTicket)} note="Valor esperado médio por lançamento" />
          <MiniMetric label="Taxa de pendências" value={formatPercent(percent(pendingCount, records.length))} note={`${pendingCount} lançamentos ainda não concluídos`} tone="warning" />
          <MiniMetric label="Taxa de exceções" value={formatPercent(exceptionRate)} note={`${exceptionRecords.length} lançamentos para investigação`} tone="danger" />
          <MiniMetric label="Saldo médio em aberto" value={formatBRL(averageOpenBalance)} note="Saldo dividido pelos lançamentos pendentes" />
        </div>
      </section>

      <div className="overview-grid overview-grid-primary">
        <ValueCoverage expected={expected} identified={identified} completedValue={completedValue} />
        <StatusOverview records={records} />
      </div>

      <div className="overview-grid overview-grid-secondary overview-grid-sources">
        <SourceOverview records={records} />
        <AttentionList records={records} onOpenExceptions={onOpenExceptions} />
      </div>

      <div className="overview-grid overview-grid-tertiary">
        <DailyMovement records={records} />
        <AutomationOverview lastSync={lastSync} activity={activity} onOpenReconciliation={onOpenReconciliation} />
      </div>

      <p className="overview-footnote">Dados fictícios para demonstração. Indicadores de tempo de resolução, envelhecimento de exceções e taxa de conciliação automática dependem de histórico de eventos e identificação do método de correspondência, ainda não registrados nesta versão.</p>
      <button className="overview-export-link" type="button" onClick={onExport}>Exportar registros demonstrativos</button>
    </div>
  );
}

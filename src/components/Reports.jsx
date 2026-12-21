import { useMemo, useState } from 'react';
import { DATA_SOURCES } from '../data/records';
import { formatBRL, isException, remaining, statusLabel } from '../utils/format';

const sum = (items, key) => items.reduce((total, item) => total + (Number(item[key]) || 0), 0);
const countStatus = (items, status) => items.filter((item) => item.status === status).length;
const formatDate = (key) => key ? key.split('-').reverse().join('/') : '—';
const percent = (part, total) => total > 0 ? `${((part / total) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '0,0%';
const money = (value) => Number(value || 0).toFixed(2).replace('.', ',');

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n')}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function makeReports(records) {
  const expected = sum(records, 'expected');
  const identified = sum(records, 'found');
  const open = records.reduce((total, item) => total + remaining(item), 0);
  const done = records.filter((item) => item.status === 'done');
  const waiting = records.filter((item) => item.status === 'awaiting');
  const exceptions = records.filter(isException);
  const notDone = records.filter((item) => item.status !== 'done');
  const daily = [...new Set(records.map((item) => item.date))].sort().map((date) => {
    const rows = records.filter((item) => item.date === date);
    return { date, rows, expected: sum(rows, 'expected'), identified: sum(rows, 'found'), open: rows.reduce((total, item) => total + remaining(item), 0) };
  });
  const bySource = DATA_SOURCES.map((source) => {
    const rows = records.filter((item) => item.source === source);
    const sourceExpected = sum(rows, 'expected');
    return {
      source, rows, expected: sourceExpected, identified: sum(rows, 'found'),
      open: rows.reduce((total, item) => total + remaining(item), 0),
      done: countStatus(rows, 'done'), waiting: countStatus(rows, 'awaiting'),
      exceptions: rows.filter(isException).length,
    };
  });

  return [
    {
      id: 'summary', title: 'Resumo gerencial', subtitle: 'Consolidado financeiro e operacional do período selecionado.',
      detail: `${records.length} lançamentos · ${formatBRL(expected)} esperados`,
      headers: ['Indicador', 'Resultado'],
      rows: [
        ['Lançamentos analisados', records.length],
        ['Valor esperado', money(expected)],
        ['Valor identificado', money(identified)],
        ['Saldo em aberto', money(open)],
        ['Cobertura financeira', percent(identified, expected)],
        ['Concluídos integralmente', `${done.length} (${percent(done.length, records.length)})`],
        ['Aguardando liquidação', `${waiting.length} (${money(sum(waiting, 'waiting'))})`],
        ['Exceções', `${exceptions.length} (${money(sum(exceptions, 'exception'))})`],
        ['Lançamentos não concluídos', notDone.length],
        ['Ticket médio esperado', money(records.length ? expected / records.length : 0)],
      ],
    },
    {
      id: 'detail', title: 'Lançamentos detalhados', subtitle: 'Base analítica linha a linha para conferência e tratamento externo.',
      detail: `${records.length} linhas disponíveis para exportação`,
      headers: ['Data', 'Origem', 'Referência', 'Tipo', 'Valor esperado', 'Valor identificado', 'Saldo em aberto', 'Situação', 'Revisado', 'Regra de correspondência'],
      rows: records.slice().sort((a, b) => a.date.localeCompare(b.date) || a.source.localeCompare(b.source)).map((item) => [
        formatDate(item.date), item.source, item.ref, item.kind, money(item.expected), money(item.found), money(remaining(item)), statusLabel(item.status), item.reviewed ? 'Sim' : 'Não', item.matchRule || '',
      ]),
    },
    {
      id: 'exceptions', title: 'Pendências e divergências', subtitle: 'Itens que ainda precisam de liquidação, investigação ou acompanhamento.',
      detail: `${notDone.length} lançamentos não concluídos · ${formatBRL(open)} em aberto`,
      headers: ['Data', 'Origem', 'Referência', 'Situação', 'Valor esperado', 'Valor identificado', 'Saldo em aberto', 'Valor em exceção', 'Descrição', 'Próxima ação'],
      rows: notDone.map((item) => [
        formatDate(item.date), item.source, item.ref, statusLabel(item.status), money(item.expected), money(item.found), money(remaining(item)), money(item.exception || 0), item.note || '', item.nextStep || (item.status === 'awaiting' ? 'Acompanhar o prazo de liquidação.' : 'Investigar a diferença e registrar a resolução.'),
      ]),
    },
    {
      id: 'sources', title: 'Desempenho por fonte', subtitle: 'Volume, valores identificados e saldo em aberto para cada origem.',
      detail: `${DATA_SOURCES.length} fontes monitoradas`,
      headers: ['Fonte', 'Lançamentos', 'Valor esperado', 'Valor identificado', 'Saldo em aberto', 'Cobertura financeira', 'Concluídos', 'Aguardando', 'Exceções'],
      rows: bySource.map((item) => [item.source, item.rows.length, money(item.expected), money(item.identified), money(item.open), percent(item.identified, item.expected), item.done, item.waiting, item.exceptions]),
    },
    {
      id: 'daily', title: 'Consolidado diário', subtitle: 'Evolução diária do volume e da cobertura das conciliações.',
      detail: `${daily.length} datas com registros`,
      headers: ['Data', 'Lançamentos', 'Valor esperado', 'Valor identificado', 'Saldo em aberto', 'Concluídos', 'Aguardando', 'Exceções'],
      rows: daily.map((item) => [formatDate(item.date), item.rows.length, money(item.expected), money(item.identified), money(item.open), countStatus(item.rows, 'done'), countStatus(item.rows, 'awaiting'), item.rows.filter(isException).length]),
    },
  ];
}

function ReportIcon({ type }) {
  const icons = { summary: '▥', detail: '☷', exceptions: '△', sources: '⇄', daily: '▦' };
  return <span className="report-card-icon" aria-hidden="true">{icons[type] || '▤'}</span>;
}

export default function Reports({ records }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [source, setSource] = useState('all');
  const invalidRange = Boolean(startDate && endDate && startDate > endDate);

  const filteredRecords = useMemo(() => records.filter((item) =>
    (!startDate || item.date >= startDate)
    && (!endDate || item.date <= endDate)
    && (source === 'all' || item.source === source),
  ), [records, startDate, endDate, source]);

  const reports = useMemo(() => makeReports(filteredRecords), [filteredRecords]);
  const currentPeriod = filteredRecords.length
    ? `${formatDate(filteredRecords.map((item) => item.date).sort()[0])} a ${formatDate(filteredRecords.map((item) => item.date).sort().at(-1))}`
    : 'Sem registros no período';

  const clearFilters = () => { setStartDate(''); setEndDate(''); setSource('all'); };
  const handleDownload = (report) => {
    if (!filteredRecords.length || invalidRange) return;
    const today = new Date().toISOString().slice(0, 10);
    downloadCsv(`concilia-${report.id}-${today}.csv`, report.headers, report.rows);
  };

  return (
    <>
      <div className="page-head reports-page-head">
        <div>
          <div className="eyebrow">FINANCEIRO &nbsp; / &nbsp; RELATÓRIOS</div>
          <h1>Relatórios</h1>
          <p className="subtitle">Exporte informações organizadas para análise, controle e conferência.</p>
        </div>
      </div>

      <section className="reports-filterbar" aria-label="Filtros dos relatórios">
        <div className="reports-filter-field"><label htmlFor="report-start">DE</label><input id="report-start" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></div>
        <div className="reports-filter-field"><label htmlFor="report-end">ATÉ</label><input id="report-end" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></div>
        <div className="reports-filter-field reports-source-field"><label htmlFor="report-source">ORIGEM</label><select id="report-source" value={source} onChange={(event) => setSource(event.target.value)}><option value="all">Todas as fontes</option>{DATA_SOURCES.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
        <button className="btn" type="button" onClick={clearFilters}>Limpar filtros</button>
      </section>
      {invalidRange && <p className="reports-validation" role="alert">A data inicial deve ser anterior ou igual à data final.</p>}

      <div className="reports-context-row">
        <div><span className="reports-context-label">BASE DISPONÍVEL PARA EXPORTAÇÃO</span><strong>{filteredRecords.length} lançamentos</strong></div>
        <div><span className="reports-context-label">PERÍODO DOS DADOS</span><strong>{currentPeriod}</strong></div>
        <div><span className="reports-context-label">FORMATO</span><strong>CSV · compatível com Excel</strong></div>
      </div>

      <section className="reports-grid" aria-label="Relatórios disponíveis">
        {reports.map((report) => (
          <article className="report-card" key={report.id}>
            <div className="report-card-top"><ReportIcon type={report.id} /><span className="report-format">CSV</span></div>
            <h2>{report.title}</h2>
            <p>{report.subtitle}</p>
            <div className="report-card-detail">{report.detail}</div>
            <button className="btn primary report-download" type="button" disabled={!filteredRecords.length || invalidRange} onClick={() => handleDownload(report)}><span>↓</span> Baixar relatório</button>
          </article>
        ))}
      </section>

      <div className="reports-footnote"><span>i</span><p>Os arquivos refletem os registros demonstrativos e os filtros selecionados no momento da exportação. O formato CSV utiliza separador ponto e vírgula e codificação UTF-8 para facilitar a abertura em planilhas.</p></div>
    </>
  );
}

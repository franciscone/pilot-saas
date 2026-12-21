import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import { MobileNavigation, Sidebar } from './components/Navigation';
import AutomationStrip from './components/AutomationStrip';
import FilterBar from './components/FilterBar';
import Metrics from './components/Metrics';
import CalendarView from './components/CalendarView';
import ExceptionsList from './components/ExceptionsList';
import { AllTransactionsTable } from './components/TransactionsTable';
import { SidePanel } from './components/SidePanel';
import DetailDialog from './components/DetailDialog';
import OverviewDashboard from './components/OverviewDashboard';
import Companies from './components/Companies';
import Reports from './components/Reports';
import Preferences from './features/preferences/ui/Preferences';
import Login from './components/Login';
import { initialRecords } from './data/records';
import { formatDateTime, getTotals, isException } from './utils/format';

const initialActivity = [
  { icon: '✓', title: '12 registros processados', description: 'Coleta e padronização concluídas · 01:15' },
  { icon: '↔', title: '10 correspondências confirmadas', description: 'Valores e referências compatíveis · 01:15' },
  { icon: '!', title: '1 exceção encaminhada', description: 'Repasse iFood requer análise · 01:15' },
  { icon: '◷', title: '1 valor aguardando liquidação', description: 'Keeta · dentro do prazo esperado · 01:15' },
];

function exportCsv(records) {
  const rows = [
    ['Data', 'Origem', 'Referência', 'Tipo', 'Valor esperado', 'Valor conciliado', 'Valor em aberto', 'Situação', 'Regra de correspondência'],
    ...records.map((record) => [
      record.date,
      record.source,
      record.ref,
      record.kind,
      Number(record.expected).toFixed(2).replace('.', ','),
      Number(record.found).toFixed(2).replace('.', ','),
      Math.max(0, record.expected - record.found).toFixed(2).replace('.', ','),
      record.status,
      record.matchRule || '',
    ]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\r\n')}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'conciliacao-demonstrativa.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem('concilia-demo-auth') === '1';
    } catch {
      return false;
    }
  });
  const [records, setRecords] = useState(initialRecords);
  const [currentPage, setCurrentPage] = useState('overview');
  const [tab, setTab] = useState('calendar');
  const [company, setCompany] = useState('MEI MEI CULINÁRIA ASIÁTICA · 12.345.678/0001-90');
  const [sourceDraft, setSourceDraft] = useState('all');
  const [statusDraft, setStatusDraft] = useState('all');
  const [activeFilters, setActiveFilters] = useState({ source: 'all', status: 'all' });
  const [calendarMonth, setCalendarMonth] = useState('2026-11');
  const [selectedDate, setSelectedDate] = useState('2026-11-27');
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [lastSync, setLastSync] = useState('21/12/2026 · 01:15');
  const [activity, setActivity] = useState(initialActivity);
  const [toast, setToast] = useState('');

  const visibleRecords = useMemo(() => records.filter((record) =>
    (activeFilters.source === 'all' || record.source === activeFilters.source)
    && (activeFilters.status === 'all' || record.status === activeFilters.status),
  ), [records, activeFilters]);

  const totals = useMemo(() => getTotals(visibleRecords), [visibleRecords]);
  const pendingRecords = useMemo(() => visibleRecords.filter(isException), [visibleRecords]);
  const selectedRecord = records.find((record) => record.id === selectedRecordId) || null;

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const applyFilters = () => {
    const nextFilters = { source: sourceDraft, status: statusDraft };
    const nextRecords = records.filter((record) =>
      (nextFilters.source === 'all' || record.source === nextFilters.source)
      && (nextFilters.status === 'all' || record.status === nextFilters.status),
    );
    setActiveFilters(nextFilters);
    if (nextRecords.length) {
      const hasSelected = selectedDate && nextRecords.some((record) => record.date === selectedDate);
      const nextDate = hasSelected ? selectedDate : [...nextRecords].sort((a, b) => b.date.localeCompare(a.date))[0].date;
      setSelectedDate(nextDate);
      setCalendarMonth(nextDate.slice(0, 7));
    } else {
      setSelectedDate(null);
    }
    setToast(`${nextRecords.length} lançamento(s) encontrado(s).`);
  };

  const resetFilters = () => {
    setSourceDraft('all');
    setStatusDraft('all');
    setActiveFilters({ source: 'all', status: 'all' });
    setSelectedDate('2026-11-27');
    setCalendarMonth('2026-11');
    setToast('Filtros restaurados.');
  };

  const changeCalendarMonth = (delta) => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const next = new Date(year, month - 1 + delta, 1);
    const monthKey = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
    const available = visibleRecords
      .filter((record) => record.date.startsWith(`${monthKey}-`))
      .map((record) => record.date)
      .sort();
    setCalendarMonth(monthKey);
    setSelectedDate(available.length ? available[available.length - 1] : null);
  };

  const simulateSync = () => {
    const now = new Date();
    const timestamp = formatDateTime(now);
    setLastSync(timestamp);
    setActivity([
      { icon: '✓', title: 'Sincronização simulada concluída', description: 'Fontes consultadas e registros atualizados · agora' },
      { icon: '↔', title: `${records.length} registros processados`, description: 'Correspondências e situações recalculadas · agora' },
      { icon: '!', title: 'Exceções mantidas em análise', description: 'Itens sem correspondência segura não são conciliados automaticamente.' },
    ]);
    setToast('Sincronização demonstrativa iniciada.');
  };

  const openDetails = (recordId) => setSelectedRecordId(recordId);
  const navigateTo = (nextPage, nextTab = 'calendar') => {
    setCurrentPage(nextPage);
    if (nextPage === 'conciliation') setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const closeDetails = () => setSelectedRecordId(null);

  const handleDemoLogin = () => {
    try { window.sessionStorage.setItem('concilia-demo-auth', '1'); } catch { /* Sessão apenas em memória se storage estiver indisponível. */ }
    setIsAuthenticated(true);
    setCurrentPage('overview');
  };

  const handleLogout = () => {
    try { window.sessionStorage.removeItem('concilia-demo-auth'); } catch { /* Sem armazenamento persistente. */ }
    setIsAuthenticated(false);
    setCurrentPage('overview');
    setSelectedRecordId(null);
  };

  const markReviewed = (recordId) => {
    setRecords((current) => current.map((record) =>
      record.id === recordId ? { ...record, reviewed: true } : record,
    ));
    setToast('Análise registrada. A pendência continua aberta até ser resolvida.');
  };

  const monthDayCount = new Set(visibleRecords
    .filter((record) => record.date.startsWith(`${calendarMonth}-`))
    .map((record) => record.date)).size;
  const resultCount = tab === 'calendar'
    ? `${monthDayCount} ${monthDayCount === 1 ? 'dia com movimento' : 'dias com movimento'}`
    : tab === 'all'
      ? `${visibleRecords.length} lançamentos`
      : `${pendingRecords.length} ${pendingRecords.length === 1 ? 'exceção' : 'exceções'}`;

  if (!isAuthenticated) return <Login onLogin={handleDemoLogin} />;

  return (
    <div className="app">
      <Header onLogout={handleLogout} />
      <div className="layout">
        <Sidebar currentPage={currentPage} onNavigate={navigateTo} />
        <main className="main">
          {currentPage === 'overview' ? (
            <>
              <div className="page-head overview-page-head">
                <div>
                  <div className="eyebrow">WORKSPACE &nbsp; / &nbsp; VISÃO GERAL</div>
                  <h1>Visão geral</h1>
                  <p className="subtitle">Acompanhe os principais indicadores e a operação do módulo de conciliação.</p>
                </div>
              </div>
              <OverviewDashboard
                records={records}
                lastSync={lastSync}
                activity={activity}
                onOpenReconciliation={() => navigateTo('conciliation', 'calendar')}
                onOpenExceptions={() => navigateTo('conciliation', 'exceptions')}
                onExport={() => exportCsv(records)}
              />
            </>
          ) : currentPage === 'conciliation' ? (
            <>
              <div className="page-head">
                <div>
                  <div className="eyebrow">FINANCEIRO &nbsp; / &nbsp; CONCILIAÇÃO</div>
                  <h1>Conciliação</h1>
                  <p className="subtitle">Visualize a conciliação por data e acompanhe os lançamentos do período.</p>
                </div>
                <div className="head-actions">
                  <button className="btn" type="button" onClick={() => exportCsv(visibleRecords)}><span>↓</span> Exportar dados</button>
                  <button className="btn primary" type="button" onClick={simulateSync}><span>↻</span> Sincronizar agora</button>
                </div>
              </div>

              <AutomationStrip lastSync={lastSync} onSync={simulateSync} />
              <FilterBar
                company={company}
                onCompanyChange={setCompany}
                source={sourceDraft}
                onSourceChange={setSourceDraft}
                status={statusDraft}
                onStatusChange={setStatusDraft}
                onApply={applyFilters}
                onReset={resetFilters}
              />
              <Metrics totals={totals} pendingCount={pendingRecords.length} />
              <div className="section-top">
                <div className="tabs" role="tablist" aria-label="Visualizações da conciliação">
                  <button className={`tab ${tab === 'calendar' ? 'active' : ''}`} type="button" role="tab" aria-selected={tab === 'calendar'} onClick={() => setTab('calendar')}>Calendário</button>
                  <button className={`tab ${tab === 'exceptions' ? 'active' : ''}`} type="button" role="tab" aria-selected={tab === 'exceptions'} onClick={() => setTab('exceptions')}>
                    Exceções {pendingRecords.length > 0 && <span>({pendingRecords.length})</span>}
                  </button>
                  <button className={`tab ${tab === 'all' ? 'active' : ''}`} type="button" role="tab" aria-selected={tab === 'all'} onClick={() => setTab('all')}>Lançamentos</button>
                </div>
                <div className="result-count">{resultCount}</div>
              </div>
              <div className="workspace">
                <section className="days" aria-live="polite">
                  {tab === 'calendar' && <CalendarView records={visibleRecords} month={calendarMonth} selectedDate={selectedDate} onSelectDate={setSelectedDate} onChangeMonth={changeCalendarMonth} onDetails={openDetails} />}
                  {tab === 'exceptions' && <ExceptionsList records={visibleRecords} onDetails={openDetails} />}
                  {tab === 'all' && <AllTransactionsTable records={visibleRecords} onDetails={openDetails} />}
                </section>
                <SidePanel activity={activity} />
              </div>
            </>
          ) : currentPage === 'reports' ? (
            <Reports records={records} />
          ) : currentPage === 'companies' ? (
            <Companies onToast={setToast} />
          ) : currentPage === 'preferences' ? (
            <Preferences onToast={setToast} />
          ) : null}

          <div className="footer">CONCILIA · MÓDULO DE CONCILIAÇÃO · Dados demonstrativos.</div>
        </main>
      </div>
      <MobileNavigation currentPage={currentPage} onNavigate={navigateTo} />
      <DetailDialog record={selectedRecord} onClose={closeDetails} onMarkReviewed={markReviewed} />
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

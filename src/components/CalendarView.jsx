import { formatBRL, formatLongDate, formatMonth, getTotals, dateKey, remaining } from '../utils/format';
import { DayTransactionsTable, EmptyState } from './TransactionsTable';

const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function getCalendarDays(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(year, month - 1, 1 - offset + index);
    return { key: dateKey(date), date, outside: date.getMonth() !== month - 1 };
  });
}

function dayStatus(records) {
  if (!records.length) return 'empty';
  if (records.some((record) => record.exception > 0 || ['discrepancy', 'notfound', 'duplicate', 'canceled'].includes(record.status))) return 'exception';
  if (records.some((record) => record.waiting > 0 || record.status === 'awaiting')) return 'awaiting';
  return 'done';
}

function CalendarDay({ item, records, selected, onSelect }) {
  const status = dayStatus(records);
  const totals = getTotals(records);
  const statusText = { done: 'Conciliado', awaiting: 'Aguardando', exception: 'Com exceção' }[status];
  const countLabel = `${records.length} ${records.length === 1 ? 'lançamento' : 'lançamentos'}`;
  const accessibleLabel = records.length
    ? `${formatLongDate(item.key)} · ${countLabel} · ${formatBRL(totals.expected)}`
    : `${formatLongDate(item.key)} · Sem lançamentos nos filtros atuais`;

  return (
    <button
      type="button"
      className={`calendar-day ${item.outside ? 'outside' : ''} ${records.length ? `has-records status-${status}` : ''} ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(item.key)}
      aria-pressed={selected}
      aria-label={accessibleLabel}
    >
      <span className="calendar-day-top">
        <span className="calendar-day-number">{item.date.getDate()}</span>
        {records.length > 0 && <i className={`calendar-day-status-dot ${status}`} aria-hidden="true" />}
      </span>
      {records.length > 0 ? (
        <>
          <span className="calendar-day-count">{countLabel}</span>
          <strong className="calendar-day-amount">{formatBRL(totals.expected)}</strong>
          <span className={`calendar-day-status ${status}`}>
            <i className={`calendar-day-status-dot ${status}`} aria-hidden="true" />
            <span className="status-text">{statusText}</span>
          </span>
        </>
      ) : <span className="calendar-day-empty">—</span>}
    </button>
  );
}

function SelectedDayPanel({ records, selectedDate, onDetails }) {
  const totals = getTotals(records);
  const openAmount = records.reduce((sum, record) => sum + remaining(record), 0);

  return (
    <section className="selected-day-panel" aria-live="polite">
      <div className="selected-day-header">
        <div className="selected-day-title">
          <small>Detalhamento do dia</small>
          <h3>{formatLongDate(selectedDate)}</h3>
          <p>{records.length} {records.length === 1 ? 'lançamento encontrado' : 'lançamentos encontrados'}</p>
        </div>
        <div className="selected-day-totals">
          <div className="selected-day-total"><small>Valor esperado</small><strong>{formatBRL(totals.expected)}</strong></div>
          <div className="selected-day-total"><small>Conciliado</small><strong>{formatBRL(totals.matched)}</strong></div>
          <div className="selected-day-total"><small>Em aberto</small><strong>{formatBRL(openAmount)}</strong></div>
        </div>
      </div>
      <div className="selected-day-table">
        {records.length > 0
          ? <DayTransactionsTable records={records} onDetails={onDetails} />
          : <div className="calendar-empty-day"><strong>Nenhum lançamento nesta data</strong>Não há movimentações dentro dos filtros atuais para o dia selecionado.</div>}
      </div>
    </section>
  );
}

export default function CalendarView({ records, month, selectedDate, onSelectDate, onChangeMonth, onDetails }) {
  const grouped = records.reduce((map, record) => {
    const current = map.get(record.date) || [];
    current.push(record);
    map.set(record.date, current);
    return map;
  }, new Map());
  const calendarDays = getCalendarDays(month);
  const monthPrefix = `${month}-`;
  const daysWithRecords = new Set(records.filter((record) => record.date.startsWith(monthPrefix)).map((record) => record.date)).size;
  const selectedRecords = selectedDate ? grouped.get(selectedDate) || [] : [];

  return (
    <>
      <section className="calendar-shell" aria-label="Calendário mensal de conciliação">
        <div className="calendar-toolbar">
          <div className="calendar-toolbar-top">
            <div className="calendar-heading">
              <span className="calendar-kicker">Calendário de conciliação</span>
              <div className="calendar-month">{formatMonth(month)}</div>
            </div>
            <div className="calendar-navigation">
              <button className="calendar-nav-btn" type="button" onClick={() => onChangeMonth(-1)} aria-label="Mês anterior">‹</button>
              <button className="calendar-nav-btn" type="button" onClick={() => onChangeMonth(1)} aria-label="Próximo mês">›</button>
            </div>
          </div>
          <div className="calendar-legend">
            <span className="calendar-legend-item"><i className="calendar-legend-dot done" />Conciliado</span>
            <span className="calendar-legend-item"><i className="calendar-legend-dot awaiting" />Aguardando</span>
            <span className="calendar-legend-item"><i className="calendar-legend-dot exception" />Com exceção</span>
          </div>
        </div>
        <div className="calendar-weekdays" aria-hidden="true">
          {weekdays.map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
        </div>
        <div className="calendar-grid">
          {calendarDays.map((item) => (
            <CalendarDay
              key={item.key}
              item={item}
              records={grouped.get(item.key) || []}
              selected={selectedDate === item.key}
              onSelect={onSelectDate}
            />
          ))}
        </div>
        <div className="calendar-footnote">
          {daysWithRecords} {daysWithRecords === 1 ? 'dia com movimentação' : 'dias com movimentações'} neste mês · Selecione uma data para consultar os lançamentos e a situação da conciliação.
        </div>
      </section>
      <SelectedDayPanel records={selectedRecords} selectedDate={selectedDate} onDetails={onDetails} />
    </>
  );
}

import { COMPANY_OPTIONS, DATA_SOURCES, STATUS_OPTIONS } from '../data/records';

export default function FilterBar({
  company,
  onCompanyChange,
  source,
  onSourceChange,
  status,
  onStatusChange,
  onApply,
  onReset,
}) {
  return (
    <section className="filterbar" aria-label="Filtros da conciliação">
      <div className="field company">
        <label htmlFor="company">EMPRESA / CNPJ</label>
        <select id="company" value={company} onChange={(event) => onCompanyChange(event.target.value)}>
          {COMPANY_OPTIONS.map((option) => <option key={option}>{option}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="sourceFilter">ORIGEM</label>
        <select id="sourceFilter" value={source} onChange={(event) => onSourceChange(event.target.value)}>
          <option value="all">Todas</option>
          {DATA_SOURCES.map((item) => <option value={item} key={item}>{item}</option>)}
        </select>
      </div>
      <div className="field status-filter">
        <label htmlFor="statusFilter">SITUAÇÃO</label>
        <select id="statusFilter" value={status} onChange={(event) => onStatusChange(event.target.value)}>
          {STATUS_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
        </select>
      </div>
      <div className="filter-actions">
        <button className="btn primary" type="button" onClick={onApply}>Aplicar</button>
        <button className="btn" type="button" onClick={onReset} title="Limpar filtros">Limpar</button>
      </div>
    </section>
  );
}

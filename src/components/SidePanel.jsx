import { DATA_SOURCES, SOURCE_COLORS } from '../data/records';
import { StatusLegend } from './Status';

export function SidePanel({ activity }) {
  return (
    <aside className="right-column">
      <section className="side-card">
        <h2 className="card-title">Fontes de informação</h2>
        <p className="card-subtitle">Estado das conexões · ambiente demonstrativo</p>
        <div className="integration-list">
          {DATA_SOURCES.map((source) => (
            <div className="integration-row" key={source}>
              <span className="integration-name"><i style={{ background: SOURCE_COLORS[source] }} />{source}</span>
              <span className="integration-status">Demonstrativo</span>
            </div>
          ))}
        </div>
        <p className="card-subtitle" style={{ margin: '12px 0 0' }}>
          Os estados acima são ilustrativos; nenhuma API está conectada nesta POC.
        </p>
      </section>

      <section className="side-card">
        <h2 className="card-title">Última execução</h2>
        <p className="card-subtitle">Resumo da rotina automática</p>
        <div className="activity-list">
          {activity.map((entry, index) => (
            <div className="activity-entry" key={`${entry.title}-${index}`}>
              <div className="activity-mark">{entry.icon}</div>
              <div><b>{entry.title}</b><span>{entry.description}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="side-card">
        <h2 className="card-title">Situações monitoradas</h2>
        <p className="card-subtitle">Classificações utilizadas pelo sistema</p>
        <StatusLegend />
      </section>
    </aside>
  );
}

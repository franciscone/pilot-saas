import { DATA_SOURCES, SOURCE_COLORS } from '../data/records';

const pipelineSteps = ['Coleta', 'Padronização', 'Correspondência', 'Conciliação', 'Exceções'];

export default function AutomationStrip({ lastSync, onSync }) {
  return (
    <section className="automation-strip" aria-label="Monitoramento da automação">
      <div className="automation-main">
        <div className="automation-title">
          <i className="live-dot" />
          Automação ativa
          <span className="badge done">5 fontes configuradas</span>
        </div>
        <div className="source-chips">
          {DATA_SOURCES.map((source) => (
            <span className="source-chip" key={source}>
              <i style={{ background: SOURCE_COLORS[source] }} />{source}
            </span>
          ))}
        </div>
        <div className="pipeline">
          {pipelineSteps.map((step, index) => (
            <span className="pipeline-fragment" key={step}>
              {index > 0 && <span className="arrow">→</span>}
              <span className="step">{step}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="sync-box">
        <div className="sync-meta">
          <small>ÚLTIMA SINCRONIZAÇÃO · DEMONSTRAÇÃO</small>
          <strong>{lastSync}</strong>
          <span>Próxima execução: automática a cada 30 min</span>
        </div>
        <button className="sync-button" type="button" onClick={onSync}>↻ Sincronizar</button>
      </div>
    </section>
  );
}

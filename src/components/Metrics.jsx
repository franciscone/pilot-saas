import { formatBRL } from '../utils/format';

export default function Metrics({ totals, pendingCount }) {
  const cards = [
    { label: 'Valor esperado', value: formatBRL(totals.expected), foot: 'Vendas e recebimentos previstos' },
    { label: 'Conciliado automaticamente', value: formatBRL(totals.matched), foot: `${totals.rate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do valor esperado`, valueClass: 'good-value', footClass: 'good' },
    { label: 'Aguardando liquidação', value: formatBRL(totals.waiting), foot: 'Dentro do prazo previsto' },
    { label: 'Exceções', value: formatBRL(totals.exceptions), foot: `${pendingCount} ${pendingCount === 1 ? 'item precisa' : 'itens precisam'} de análise`, valueClass: 'bad-value' },
  ];

  return (
    <section className="metrics" aria-label="Indicadores do período">
      {cards.map((card) => (
        <div className="metric" key={card.label}>
          <div className="metric-label">{card.label}</div>
          <div className={`metric-value ${card.valueClass || ''}`}>{card.value}</div>
          <div className={`metric-foot ${card.footClass || ''}`}>{card.foot}</div>
        </div>
      ))}
    </section>
  );
}

import { useState } from 'react';

const initialGeneral = {
  language: 'Português (Brasil)',
  timezone: 'America/Sao_Paulo',
  currency: 'BRL',
  dateFormat: 'DD/MM/AAAA',
};
const initialReconciliation = {
  automaticMatching: true,
  tolerance: '0,05',
  settlementWindow: '2',
  partialNeedsReview: true,
  retryOnNextSync: true,
};
const initialNotifications = {
  exception: true,
  syncFailure: true,
  dailySummary: false,
  reviewedItems: false,
};

function PageHeader({ onReset, onSave }) {
  return (
    <div className="page-head settings-page-head">
      <div>
        <div className="eyebrow">CONFIGURAÇÃO &nbsp; / &nbsp; PREFERÊNCIAS</div>
        <h1>Preferências</h1>
        <p className="subtitle">Defina os padrões operacionais e a forma como o Concilia acompanha sua rotina.</p>
      </div>
      <div className="head-actions"><button className="btn" type="button" onClick={onReset}>Restaurar padrão</button><button className="btn primary" type="button" onClick={onSave}>Salvar preferências</button></div>
    </div>
  );
}

function PreferenceCard({ icon, title, description, children }) {
  return (
    <section className="settings-preference-card">
      <div className="settings-preference-heading"><span className="settings-preference-icon">{icon}</span><div><h2>{title}</h2><p>{description}</p></div></div>
      <div className="settings-preference-content">{children}</div>
    </section>
  );
}

function PreferenceRow({ title, description, children }) {
  return <div className="settings-preference-row"><div className="settings-preference-row-copy"><strong>{title}</strong><span>{description}</span></div><div className="settings-preference-control">{children}</div></div>;
}

function Toggle({ checked, onChange, label }) {
  return (
    <button className={`settings-toggle${checked ? ' on' : ''}`} type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

export default function Preferences({ onToast }) {
  const [general, setGeneral] = useState(initialGeneral);
  const [reconciliation, setReconciliation] = useState(initialReconciliation);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeSection, setActiveSection] = useState('general');

  const updateGeneral = (key, value) => setGeneral((current) => ({ ...current, [key]: value }));
  const updateReconciliation = (key, value) => setReconciliation((current) => ({ ...current, [key]: value }));
  const updateNotifications = (key, value) => setNotifications((current) => ({ ...current, [key]: value }));
  const save = () => onToast('Preferências atualizadas nesta demonstração.');
  const reset = () => {
    setGeneral(initialGeneral);
    setReconciliation(initialReconciliation);
    setNotifications(initialNotifications);
    onToast('Preferências restauradas para os valores padrão.');
  };

  return (
    <>
      <PageHeader onSave={save} onReset={reset} />
      <div className="settings-preferences-layout">
        <nav className="settings-preferences-nav" aria-label="Seções de preferências">
          <span className="settings-preferences-nav-title">PREFERÊNCIAS</span>
          <button type="button" className={activeSection === 'general' ? 'active' : ''} onClick={() => { setActiveSection('general'); document.getElementById('settings-general')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>◷ <span>Geral</span></button>
          <button type="button" className={activeSection === 'reconciliation' ? 'active' : ''} onClick={() => { setActiveSection('reconciliation'); document.getElementById('settings-reconciliation')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>⇄ <span>Conciliação</span></button>
          <button type="button" className={activeSection === 'notifications' ? 'active' : ''} onClick={() => { setActiveSection('notifications'); document.getElementById('settings-notifications')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>♧ <span>Notificações</span></button>
        </nav>

        <div className="settings-preferences-main">
          <div id="settings-general">
            <PreferenceCard icon="◷" title="Geral" description="Padrões regionais usados na apresentação de datas e valores.">
              <PreferenceRow title="Idioma" description="Idioma dos textos e elementos da interface."><select value={general.language} onChange={(event) => updateGeneral('language', event.target.value)}><option>Português (Brasil)</option><option>English</option><option>Español</option></select></PreferenceRow>
              <PreferenceRow title="Fuso horário" description="Usado para registrar horários de processamento e eventos."><select value={general.timezone} onChange={(event) => updateGeneral('timezone', event.target.value)}><option value="America/Sao_Paulo">Brasília (GMT−03:00)</option><option value="America/Manaus">Manaus (GMT−04:00)</option><option value="UTC">UTC</option></select></PreferenceRow>
              <PreferenceRow title="Moeda padrão" description="Moeda utilizada nos valores apresentados no módulo."><select value={general.currency} onChange={(event) => updateGeneral('currency', event.target.value)}><option value="BRL">Real brasileiro (BRL)</option><option value="USD">Dólar americano (USD)</option></select></PreferenceRow>
              <PreferenceRow title="Formato de data" description="Como as datas serão exibidas nas tabelas e relatórios."><select value={general.dateFormat} onChange={(event) => updateGeneral('dateFormat', event.target.value)}><option>DD/MM/AAAA</option><option>AAAA-MM-DD</option><option>MM/DD/AAAA</option></select></PreferenceRow>
            </PreferenceCard>
          </div>

          <div id="settings-reconciliation">
            <PreferenceCard icon="⇄" title="Conciliação" description="Parâmetros gerais para apoiar a identificação de correspondências.">
              <PreferenceRow title="Correspondência automática" description="Permite que o sistema classifique correspondências consideradas seguras."><Toggle checked={reconciliation.automaticMatching} onChange={(value) => updateReconciliation('automaticMatching', value)} label="Correspondência automática" /></PreferenceRow>
              <PreferenceRow title="Tolerância de diferença" description="Diferença máxima permitida para sugerir uma correspondência. Exige validação da regra por fonte."><div className="settings-input-with-prefix"><span>R$</span><input inputMode="decimal" value={reconciliation.tolerance} onChange={(event) => updateReconciliation('tolerance', event.target.value)} /></div></PreferenceRow>
              <PreferenceRow title="Janela esperada de liquidação" description="Prazo de referência para sinalizar recebimentos ainda não identificados."><div className="settings-input-with-suffix"><input inputMode="numeric" value={reconciliation.settlementWindow} onChange={(event) => updateReconciliation('settlementWindow', event.target.value.replace(/\D/g, '').slice(0, 2))} /><span>dias</span></div></PreferenceRow>
              <PreferenceRow title="Revisão de correspondências parciais" description="Mantém casos com identificação parcial em aberto para análise."><Toggle checked={reconciliation.partialNeedsReview} onChange={(value) => updateReconciliation('partialNeedsReview', value)} label="Revisão de correspondências parciais" /></PreferenceRow>
              <PreferenceRow title="Reprocessar na próxima sincronização" description="Tenta novamente identificar itens que continuam sem correspondência."><Toggle checked={reconciliation.retryOnNextSync} onChange={(value) => updateReconciliation('retryOnNextSync', value)} label="Reprocessamento automático" /></PreferenceRow>
            </PreferenceCard>
          </div>

          <div id="settings-notifications">
            <PreferenceCard icon="♧" title="Notificações" description="Escolha quais eventos operacionais merecem destaque.">
              <PreferenceRow title="Novas divergências" description="Avisar quando uma movimentação exigir análise manual."><Toggle checked={notifications.exception} onChange={(value) => updateNotifications('exception', value)} label="Notificações de divergências" /></PreferenceRow>
              <PreferenceRow title="Falha na sincronização" description="Avisar quando uma rotina de coleta não for concluída."><Toggle checked={notifications.syncFailure} onChange={(value) => updateNotifications('syncFailure', value)} label="Notificações de falha na sincronização" /></PreferenceRow>
              <PreferenceRow title="Resumo diário" description="Consolidar o volume processado e os itens que continuam pendentes."><Toggle checked={notifications.dailySummary} onChange={(value) => updateNotifications('dailySummary', value)} label="Resumo diário" /></PreferenceRow>
              <PreferenceRow title="Análises registradas" description="Avisar quando um usuário registrar a revisão de uma exceção."><Toggle checked={notifications.reviewedItems} onChange={(value) => updateNotifications('reviewedItems', value)} label="Notificações de análises registradas" /></PreferenceRow>
            </PreferenceCard>
          </div>

          <div className="settings-info-banner"><span>i</span><p><strong>Preferências demonstrativas.</strong> Os controles respondem nesta interface, mas ainda não são persistidos em uma conta ou aplicados ao processamento real. A gravação definitiva será habilitada com o backend e o controle de permissões.</p></div>
        </div>
      </div>
    </>
  );
}

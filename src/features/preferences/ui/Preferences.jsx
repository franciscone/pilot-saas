import { PREFERENCE_GROUPS } from '../domain/preferencesConfig.js';
import { usePreferences } from '../application/usePreferences.js';
import './preferences.css';

function PreferenceSwitch({ checked, onChange, label }) {
  return (
    <button
      className={`preference-switch${checked ? ' is-checked' : ''}`}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <span className="preference-switch-thumb" />
    </button>
  );
}

function PreferenceRow({ title, description, children }) {
  return (
    <div className="preference-row">
      <div className="preference-row-copy">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      <div className="preference-row-control">{children}</div>
    </div>
  );
}

function PreferenceSelect({ id, label, value, onChange, children }) {
  return (
    <select id={id} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {children}
    </select>
  );
}

function PreferenceGroup({ id, title, description, children }) {
  return (
    <section className="preference-group" aria-labelledby={`preference-group-${id}`}>
      <header className="preference-group-header">
        <div className="preference-group-index" aria-hidden="true">{String(PREFERENCE_GROUPS.findIndex((group) => group.id === id) + 1).padStart(2, '0')}</div>
        <div>
          <h3 id={`preference-group-${id}`}>{title}</h3>
          <p>{description}</p>
        </div>
      </header>
      <div className="preference-group-rows">{children}</div>
    </section>
  );
}

function GeneralPreferences({ settings, update }) {
  return (
    <PreferenceGroup {...PREFERENCE_GROUPS[0]}>
      <PreferenceRow title="Idioma" description="Idioma dos textos e elementos da interface.">
        <PreferenceSelect id="pref-language" label="Idioma" value={settings.general.language} onChange={(value) => update('general', 'language', value)}>
          <option value="pt-BR">Português (Brasil)</option>
          <option value="en-US">English (United States)</option>
          <option value="es-ES">Español</option>
        </PreferenceSelect>
      </PreferenceRow>
      <PreferenceRow title="Fuso horário" description="Referência para horários de sincronização e registros.">
        <PreferenceSelect id="pref-timezone" label="Fuso horário" value={settings.general.timezone} onChange={(value) => update('general', 'timezone', value)}>
          <option value="America/Sao_Paulo">Brasília · GMT−03:00</option>
          <option value="America/Manaus">Manaus · GMT−04:00</option>
          <option value="UTC">UTC · GMT+00:00</option>
        </PreferenceSelect>
      </PreferenceRow>
      <PreferenceRow title="Moeda padrão" description="Moeda de referência para valores e relatórios.">
        <PreferenceSelect id="pref-currency" label="Moeda padrão" value={settings.general.currency} onChange={(value) => update('general', 'currency', value)}>
          <option value="BRL">Real brasileiro · BRL</option>
          <option value="USD">Dólar americano · USD</option>
        </PreferenceSelect>
      </PreferenceRow>
      <PreferenceRow title="Formato de data" description="Ordem de dia, mês e ano nas telas e exportações.">
        <PreferenceSelect id="pref-date-format" label="Formato de data" value={settings.general.dateFormat} onChange={(value) => update('general', 'dateFormat', value)}>
          <option value="DD/MM/YYYY">DD/MM/AAAA</option>
          <option value="YYYY-MM-DD">AAAA-MM-DD</option>
          <option value="MM/DD/YYYY">MM/DD/AAAA</option>
        </PreferenceSelect>
      </PreferenceRow>
    </PreferenceGroup>
  );
}

function ReconciliationPreferences({ settings, update }) {
  return (
    <PreferenceGroup {...PREFERENCE_GROUPS[1]}>
      <PreferenceRow title="Correspondência automática" description="Classifica automaticamente registros que atendam aos critérios definidos.">
        <PreferenceSwitch checked={settings.reconciliation.automaticMatching} onChange={(value) => update('reconciliation', 'automaticMatching', value)} label="Correspondência automática" />
      </PreferenceRow>
      <PreferenceRow title="Tolerância de diferença" description="Diferença máxima para sugerir uma correspondência, em reais.">
        <div className="preference-input-unit">
          <span aria-hidden="true">R$</span>
          <input
            id="pref-tolerance"
            aria-label="Tolerância de diferença em reais"
            inputMode="decimal"
            value={settings.reconciliation.tolerance}
            onChange={(event) => update('reconciliation', 'tolerance', event.target.value.replace(/[^\d,.]/g, ''))}
          />
        </div>
      </PreferenceRow>
      <PreferenceRow title="Janela esperada de liquidação" description="Prazo de referência antes de destacar um recebimento como atrasado.">
        <div className="preference-input-unit preference-input-unit-suffix">
          <input
            id="pref-settlement-window"
            aria-label="Janela esperada de liquidação em dias"
            type="number"
            min="0"
            max="90"
            inputMode="numeric"
            value={settings.reconciliation.settlementWindow}
            onChange={(event) => update('reconciliation', 'settlementWindow', event.target.value)}
          />
          <span>dias</span>
        </div>
      </PreferenceRow>
      <PreferenceRow title="Revisar correspondências parciais" description="Mantém registros parcialmente identificados em aberto para análise.">
        <PreferenceSwitch checked={settings.reconciliation.partialNeedsReview} onChange={(value) => update('reconciliation', 'partialNeedsReview', value)} label="Revisar correspondências parciais" />
      </PreferenceRow>
      <PreferenceRow title="Tentar novamente na sincronização" description="Reprocessa registros sem correspondência durante a próxima coleta.">
        <PreferenceSwitch checked={settings.reconciliation.retryOnNextSync} onChange={(value) => update('reconciliation', 'retryOnNextSync', value)} label="Tentar novamente na sincronização" />
      </PreferenceRow>
    </PreferenceGroup>
  );
}

function NotificationPreferences({ settings, update }) {
  return (
    <PreferenceGroup {...PREFERENCE_GROUPS[2]}>
      <PreferenceRow title="Novas divergências" description="Quando um lançamento apresentar diferença e precisar de análise.">
        <PreferenceSwitch checked={settings.notifications.exception} onChange={(value) => update('notifications', 'exception', value)} label="Notificações de novas divergências" />
      </PreferenceRow>
      <PreferenceRow title="Falha na sincronização" description="Quando a coleta de dados de uma fonte não for concluída.">
        <PreferenceSwitch checked={settings.notifications.syncFailure} onChange={(value) => update('notifications', 'syncFailure', value)} label="Notificações de falha na sincronização" />
      </PreferenceRow>
      <PreferenceRow title="Resumo diário" description="Resumo do volume processado e dos itens que continuam pendentes.">
        <PreferenceSwitch checked={settings.notifications.dailySummary} onChange={(value) => update('notifications', 'dailySummary', value)} label="Resumo diário" />
      </PreferenceRow>
      <PreferenceRow title="Análises registradas" description="Quando um usuário registrar a revisão de uma exceção.">
        <PreferenceSwitch checked={settings.notifications.reviewedItems} onChange={(value) => update('notifications', 'reviewedItems', value)} label="Notificações de análises registradas" />
      </PreferenceRow>
    </PreferenceGroup>
  );
}

export default function Preferences({ onToast }) {
  const { settings, hasUnsavedChanges, update, save, restoreDefaults } = usePreferences();

  function handleSave() {
    const didSave = save();
    onToast?.(didSave
      ? 'Preferências salvas neste navegador.'
      : 'Não foi possível salvar as preferências neste navegador.');
  }

  function handleRestore() {
    restoreDefaults();
    onToast?.('Valores padrão restaurados. Salve para confirmar.');
  }

  return (
    <div className="preferences-page">
      <header className="preferences-page-header">
        <div className="preferences-page-heading">
          <div className="eyebrow">CONFIGURAÇÃO / PREFERÊNCIAS</div>
          <h1>Preferências</h1>
          <p className="subtitle">Ajuste os padrões de exibição e o comportamento da conciliação.</p>
        </div>
        <div className="preferences-toolbar">
          <span className={`preferences-save-state${hasUnsavedChanges ? ' is-pending' : ''}`} role="status">
            <span aria-hidden="true" />
            {hasUnsavedChanges ? 'Alterações não salvas' : 'Tudo salvo'}
          </span>
          <div className="preferences-toolbar-actions">
            <button className="btn" type="button" onClick={handleRestore}>Restaurar padrões</button>
            <button className="btn primary" type="button" onClick={handleSave} disabled={!hasUnsavedChanges}>Salvar alterações</button>
          </div>
        </div>
      </header>

      <div className="preferences-content">
        <GeneralPreferences settings={settings} update={update} />
        <ReconciliationPreferences settings={settings} update={update} />
        <NotificationPreferences settings={settings} update={update} />
      </div>

      <aside className="preferences-info" aria-label="Informação sobre a persistência das preferências">
        <span aria-hidden="true">i</span>
        <p>As opções são salvas somente neste navegador. Elas ainda não alteram o processamento real das integrações nem são sincronizadas entre usuários e dispositivos.</p>
      </aside>
    </div>
  );
}

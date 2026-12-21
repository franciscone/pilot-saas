import { useMemo, useState } from 'react';
import { DATA_SOURCES, SOURCE_COLORS } from '../data/records';

const initialCompanies = [
  {
    id: 'company-1', legalName: 'MEI MEI CULINÁRIA ASIÁTICA', tradeName: 'MEI MEI',
    cnpj: '12.345.678/0001-90', unit: 'Matriz', city: 'São Paulo · SP', status: 'Ativa',
  },
  {
    id: 'company-2', legalName: 'MEI MEI CULINÁRIA ASIÁTICA', tradeName: 'MEI MEI · Unidade 2',
    cnpj: '12.345.678/0002-70', unit: 'Unidade 2', city: 'São Paulo · SP', status: 'Ativa',
  },
];

const initialAccounts = [
  {
    id: 'account-1', name: 'Conta principal', institution: 'Instituição demonstrativa',
    type: 'Conta corrente', companyId: 'company-1', agency: '0001', lastDigits: '1204', purpose: 'Recebimentos', status: 'Ativa',
  },
  {
    id: 'account-2', name: 'Conta de liquidação · Unidade 2', institution: 'Instituição demonstrativa',
    type: 'Conta corrente', companyId: 'company-2', agency: '0001', lastDigits: '0935', purpose: 'Recebimentos', status: 'Ativa',
  },
];

function PageHeader({ title, description, action, eyebrow = 'CONFIGURAÇÃO' }) {
  return (
    <div className="page-head settings-page-head">
      <div>
        <div className="eyebrow">CONFIGURAÇÃO &nbsp; / &nbsp; {eyebrow}</div>
        <h1>{title}</h1>
        <p className="subtitle">{description}</p>
      </div>
      {action && <div className="head-actions">{action}</div>}
    </div>
  );
}

function CompanyDialog({ company, onClose, onSave }) {
  const [form, setForm] = useState(company || {
    legalName: '', tradeName: '', cnpj: '', unit: 'Matriz', city: 'São Paulo · SP',
  });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSave({ ...form, id: company?.id || `company-${Date.now()}`, status: 'Ativa' });
  };

  return (
    <div className="settings-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="company-dialog-title">
        <div className="settings-modal-head">
          <div><h2 id="company-dialog-title">{company ? 'Editar estabelecimento' : 'Adicionar estabelecimento'}</h2><p>Cadastre os dados de identificação da empresa.</p></div>
          <button className="settings-icon-button" type="button" onClick={onClose} aria-label="Fechar">×</button>
        </div>
        <form onSubmit={submit}>
          <div className="settings-form-grid">
            <label className="settings-field settings-field-full">Razão social<input required value={form.legalName} onChange={(event) => update('legalName', event.target.value)} placeholder="Razão social" /></label>
            <label className="settings-field">Nome fantasia<input value={form.tradeName} onChange={(event) => update('tradeName', event.target.value)} placeholder="Nome fantasia" /></label>
            <label className="settings-field">CNPJ<input required value={form.cnpj} onChange={(event) => update('cnpj', event.target.value)} placeholder="00.000.000/0000-00" /></label>
            <label className="settings-field">Identificação da unidade<select value={form.unit} onChange={(event) => update('unit', event.target.value)}><option>Matriz</option><option>Filial</option><option>Unidade 2</option><option>Unidade 3</option><option>Outro</option></select></label>
            <label className="settings-field">Cidade / UF<input value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="Cidade · UF" /></label>
          </div>
          <div className="settings-modal-foot"><button className="btn" type="button" onClick={onClose}>Cancelar</button><button className="btn primary" type="submit">Salvar estabelecimento</button></div>
        </form>
      </section>
    </div>
  );
}

function AccountDialog({ account, companies, onClose, onSave }) {
  const [form, setForm] = useState(account || {
    name: '', institution: '', type: 'Conta corrente', companyId: companies[0]?.id || '',
    agency: '', lastDigits: '', purpose: 'Recebimentos',
  });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSave({ ...form, id: account?.id || `account-${Date.now()}`, status: 'Ativa' });
  };

  return (
    <div className="settings-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
        <div className="settings-modal-head">
          <div><h2 id="account-dialog-title">{account ? 'Editar conta financeira' : 'Adicionar conta financeira'}</h2><p>Informe apenas dados de identificação. Não cadastre senhas ou tokens bancários aqui.</p></div>
          <button className="settings-icon-button" type="button" onClick={onClose} aria-label="Fechar">×</button>
        </div>
        <form onSubmit={submit}>
          <div className="settings-form-grid">
            <label className="settings-field settings-field-full">Nome da conta<input required value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Ex.: Conta de recebimentos" /></label>
            <label className="settings-field">Instituição<input required value={form.institution} onChange={(event) => update('institution', event.target.value)} placeholder="Nome da instituição" /></label>
            <label className="settings-field">Empresa vinculada<select value={form.companyId} onChange={(event) => update('companyId', event.target.value)}>{companies.map((item) => <option value={item.id} key={item.id}>{item.unit} · {item.cnpj}</option>)}</select></label>
            <label className="settings-field">Tipo<select value={form.type} onChange={(event) => update('type', event.target.value)}><option>Conta corrente</option><option>Conta poupança</option><option>Conta de pagamento</option><option>Conta digital</option></select></label>
            <label className="settings-field">Agência<input value={form.agency} onChange={(event) => update('agency', event.target.value)} placeholder="Opcional" /></label>
            <label className="settings-field">Finalidade<select value={form.purpose} onChange={(event) => update('purpose', event.target.value)}><option>Recebimentos</option><option>Movimentação</option><option>Conta de liquidação</option></select></label>
            <label className="settings-field">Últimos 4 dígitos<input inputMode="numeric" maxLength={4} pattern="[0-9]{4}" value={form.lastDigits} onChange={(event) => update('lastDigits', event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="0000" /></label>
          </div>
          <div className="settings-security-note"><span>i</span> Dados bancários completos e credenciais deverão ser tratados por uma integração segura no backend. Esta tela é demonstrativa.</div>
          <div className="settings-modal-foot"><button className="btn" type="button" onClick={onClose}>Cancelar</button><button className="btn primary" type="submit">Salvar conta</button></div>
        </form>
      </section>
    </div>
  );
}

function CompanyRows({ companies, onEdit }) {
  return (
    <div className="settings-table-wrap">
      <table className="settings-table">
        <thead><tr><th>Estabelecimento</th><th>CNPJ</th><th>Unidade</th><th>Situação</th><th /></tr></thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.id}>
              <td><div className="settings-primary-cell"><span className="settings-company-mark">{(company.tradeName || company.legalName).slice(0, 1).toUpperCase()}</span><span><strong>{company.tradeName || company.legalName}</strong><small>{company.legalName}</small></span></div></td>
              <td className="settings-mono">{company.cnpj}</td>
              <td>{company.unit}</td>
              <td><span className="settings-status-pill active"><i />{company.status}</span></td>
              <td className="settings-actions-cell"><button className="settings-text-button" type="button" onClick={() => onEdit(company)}>Editar</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AccountRows({ accounts, companies, onEdit }) {
  const companyById = useMemo(() => Object.fromEntries(companies.map((company) => [company.id, company])), [companies]);
  return (
    <div className="settings-table-wrap">
      <table className="settings-table">
        <thead><tr><th>Conta</th><th>Instituição</th><th>Empresa</th><th>Finalidade</th><th>Situação</th><th /></tr></thead>
        <tbody>
          {accounts.map((account) => (
            <tr key={account.id}>
              <td><div className="settings-primary-cell"><span className="settings-account-mark">▤</span><span><strong>{account.name}</strong><small>{account.type} · ag. {account.agency || '—'} · final {account.lastDigits || '—'}</small></span></div></td>
              <td>{account.institution}</td>
              <td><span>{companyById[account.companyId]?.unit || 'Não vinculada'}</span><small className="settings-cell-sub">{companyById[account.companyId]?.cnpj || ''}</small></td>
              <td>{account.purpose}</td>
              <td><span className="settings-status-pill active"><i />{account.status}</span></td>
              <td className="settings-actions-cell"><button className="settings-text-button" type="button" onClick={() => onEdit(account)}>Editar</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SourceRows() {
  return (
    <div className="settings-source-list">
      {DATA_SOURCES.map((source) => (
        <div className="settings-source-row" key={source}>
          <span className="settings-source-brand" style={{ '--source-color': SOURCE_COLORS[source] }}>{source.slice(0, 1)}</span>
          <div className="settings-source-copy"><strong>{source}</strong><small>Fonte de dados de conciliação</small></div>
          <span className="settings-status-pill neutral"><i />Não configurada</span>
          <span className="settings-source-action">Configuração futura</span>
        </div>
      ))}
    </div>
  );
}

export default function CompaniesAccounts({ onToast }) {
  const [section, setSection] = useState('companies');
  const [companies, setCompanies] = useState(initialCompanies);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [companyDialog, setCompanyDialog] = useState(null);
  const [accountDialog, setAccountDialog] = useState(null);

  const sectionMeta = {
    companies: { title: 'Empresas', description: 'Cadastre e organize os estabelecimentos que fazem parte da operação.', action: 'Adicionar empresa' },
    accounts: { title: 'Contas financeiras', description: 'Organize as contas de destino e associe cada uma ao estabelecimento correto.', action: 'Adicionar conta' },
    sources: { title: 'Fontes de dados', description: 'Acompanhe as origens previstas para alimentar o módulo de conciliação.', action: null },
  };
  const current = sectionMeta[section];

  const saveCompany = (company) => {
    setCompanies((items) => items.some((item) => item.id === company.id)
      ? items.map((item) => item.id === company.id ? company : item)
      : [...items, company]);
    setCompanyDialog(null);
    onToast('Estabelecimento salvo nesta demonstração.');
  };
  const saveAccount = (account) => {
    setAccounts((items) => items.some((item) => item.id === account.id)
      ? items.map((item) => item.id === account.id ? account : item)
      : [...items, account]);
    setAccountDialog(null);
    onToast('Conta financeira salva nesta demonstração.');
  };

  return (
    <>
      <PageHeader
        title="Empresas e contas"
        description="Gerencie os estabelecimentos, as contas financeiras e as fontes de dados do Concilia."
        action={current.action && <button className="btn primary" type="button" onClick={() => section === 'companies' ? setCompanyDialog({ mode: 'new' }) : setAccountDialog({ mode: 'new' })}><span>＋</span>{current.action}</button>}
        eyebrow="EMPRESAS E CONTAS"
      />

      <section className="settings-summary-grid">
        <div className="settings-summary-card"><span>Estabelecimentos</span><strong>{companies.length}</strong><small>Cadastros nesta demonstração</small></div>
        <div className="settings-summary-card"><span>Contas financeiras</span><strong>{accounts.length}</strong><small>Contas identificadas</small></div>
        <div className="settings-summary-card"><span>Fontes disponíveis</span><strong>{DATA_SOURCES.length}</strong><small>Prater, Keeta, iFood, Getnet e Rede</small></div>
      </section>

      <section className="settings-panel">
        <div className="settings-tabs" role="tablist" aria-label="Configurações de empresas e contas">
          <button type="button" role="tab" aria-selected={section === 'companies'} className={section === 'companies' ? 'active' : ''} onClick={() => setSection('companies')}>Empresas <span>{companies.length}</span></button>
          <button type="button" role="tab" aria-selected={section === 'accounts'} className={section === 'accounts' ? 'active' : ''} onClick={() => setSection('accounts')}>Contas financeiras <span>{accounts.length}</span></button>
          <button type="button" role="tab" aria-selected={section === 'sources'} className={section === 'sources' ? 'active' : ''} onClick={() => setSection('sources')}>Fontes de dados <span>{DATA_SOURCES.length}</span></button>
        </div>
        <div className="settings-panel-heading">
          <div><h2>{current.title}</h2><p>{current.description}</p></div>
          {section === 'companies' && <span className="settings-muted-count">{companies.length} cadastrados</span>}
          {section === 'accounts' && <span className="settings-muted-count">{accounts.length} cadastradas</span>}
          {section === 'sources' && <span className="settings-muted-count">{DATA_SOURCES.length} disponíveis</span>}
        </div>
        {section === 'companies' && <CompanyRows companies={companies} onEdit={(company) => setCompanyDialog(company)} />}
        {section === 'accounts' && <AccountRows accounts={accounts} companies={companies} onEdit={(account) => setAccountDialog(account)} />}
        {section === 'sources' && <SourceRows />}
      </section>

      <div className="settings-info-banner"><span>i</span><p><strong>Ambiente demonstrativo.</strong> Cadastros e alterações existem apenas nesta sessão do navegador. As integrações ainda não estão conectadas; credenciais e dados bancários completos não devem ser inseridos nesta versão.</p></div>

      {companyDialog && <CompanyDialog company={companyDialog.mode === 'new' ? null : companyDialog} onClose={() => setCompanyDialog(null)} onSave={saveCompany} />}
      {accountDialog && <AccountDialog account={accountDialog.mode === 'new' ? null : accountDialog} companies={companies} onClose={() => setAccountDialog(null)} onSave={saveAccount} />}
    </>
  );
}

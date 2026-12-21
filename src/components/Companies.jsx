import { useState } from 'react';

const initialCompanies = [
  {
    id: 'company-1',
    legalName: 'MEI MEI CULINÁRIA ASIÁTICA',
    tradeName: 'MEI MEI',
    cnpj: '12.345.678/0001-90',
    unit: 'Matriz',
    city: 'São Paulo · SP',
    status: 'Ativa',
  },
  {
    id: 'company-2',
    legalName: 'MEI MEI CULINÁRIA ASIÁTICA',
    tradeName: 'MEI MEI · Unidade 2',
    cnpj: '12.345.678/0002-70',
    unit: 'Filial',
    city: 'São Paulo · SP',
    status: 'Ativa',
  },
];

const emptyCompany = {
  legalName: '',
  tradeName: '',
  cnpj: '',
  unit: 'Matriz',
  city: '',
};

function CompanyDialog({ company, onClose, onSave }) {
  const [form, setForm] = useState(() => company || emptyCompany);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSave({
      ...form,
      id: company?.id || `company-${Date.now()}`,
      status: company?.status || 'Ativa',
    });
  };

  return (
    <div
      className="settings-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="company-dialog-title">
        <div className="settings-modal-head">
          <div>
            <h2 id="company-dialog-title">{company ? 'Editar empresa' : 'Adicionar empresa'}</h2>
            <p>Cadastre os dados de identificação do estabelecimento.</p>
          </div>
          <button className="settings-icon-button" type="button" onClick={onClose} aria-label="Fechar">×</button>
        </div>

        <form onSubmit={submit}>
          <div className="settings-form-grid">
            <label className="settings-field settings-field-full">
              Razão social
              <input required value={form.legalName} onChange={(event) => update('legalName', event.target.value)} placeholder="Razão social" />
            </label>
            <label className="settings-field">
              Nome fantasia
              <input value={form.tradeName} onChange={(event) => update('tradeName', event.target.value)} placeholder="Nome fantasia" />
            </label>
            <label className="settings-field">
              CNPJ
              <input required value={form.cnpj} onChange={(event) => update('cnpj', event.target.value)} placeholder="00.000.000/0000-00" inputMode="numeric" />
            </label>
            <label className="settings-field">
              Tipo de estabelecimento
              <select value={form.unit} onChange={(event) => update('unit', event.target.value)}>
                <option>Matriz</option>
                <option>Filial</option>
                <option>Unidade</option>
              </select>
            </label>
            <label className="settings-field">
              Cidade / UF
              <input value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="Cidade · UF" />
            </label>
          </div>

          <div className="settings-modal-foot">
            <button className="btn" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn primary" type="submit">Salvar empresa</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function CompanyTable({ companies, onEdit }) {
  return (
    <div className="settings-table-wrap company-table-wrap">
      <table className="settings-table company-table" aria-label="Empresas cadastradas">
        <caption className="sr-only">Empresas e estabelecimentos cadastrados no Concilia</caption>
        <thead>
          <tr>
            <th scope="col">Empresa / estabelecimento</th>
            <th scope="col">CNPJ</th>
            <th scope="col">Tipo</th>
            <th scope="col">Localidade</th>
            <th scope="col">Situação</th>
            <th scope="col"><span className="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.id}>
              <td data-label="Empresa / estabelecimento" className="company-name-cell">
                <div className="settings-primary-cell company-primary-cell">
                  <span className="settings-company-mark" aria-hidden="true">
                    {(company.tradeName || company.legalName).slice(0, 1).toUpperCase()}
                  </span>
                  <span>
                    <strong>{company.tradeName || company.legalName}</strong>
                    <small>{company.legalName}</small>
                  </span>
                </div>
              </td>
              <td data-label="CNPJ" className="settings-mono company-cnpj-cell">{company.cnpj}</td>
              <td data-label="Tipo">{company.unit}</td>
              <td data-label="Localidade">{company.city || '—'}</td>
              <td data-label="Situação"><span className="settings-status-pill active"><i />{company.status}</span></td>
              <td data-label="Ações" className="settings-actions-cell company-actions-cell">
                <button className="settings-text-button" type="button" onClick={() => onEdit(company)}>Editar empresa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Companies({ onToast }) {
  const [companies, setCompanies] = useState(initialCompanies);
  const [dialog, setDialog] = useState(null);

  const saveCompany = (company) => {
    setCompanies((items) => (
      items.some((item) => item.id === company.id)
        ? items.map((item) => (item.id === company.id ? company : item))
        : [...items, company]
    ));
    setDialog(null);
    onToast('Empresa salva nesta demonstração.');
  };

  return (
    <>
      <div className="page-head settings-page-head">
        <div>
          <div className="eyebrow">CONFIGURAÇÃO &nbsp; / &nbsp; EMPRESAS</div>
          <h1>Empresas</h1>
          <p className="subtitle">Organize os CNPJs e estabelecimentos que fazem parte da operação.</p>
        </div>
        <div className="head-actions">
          <button className="btn primary" type="button" onClick={() => setDialog({ mode: 'new' })}>
            <span aria-hidden="true">＋</span> Adicionar empresa
          </button>
        </div>
      </div>

      <section className="settings-summary-grid companies-summary-grid" aria-label="Resumo de empresas">
        <div className="settings-summary-card">
          <span>Empresas e estabelecimentos</span>
          <strong>{companies.length}</strong>
          <small>Cadastros nesta demonstração</small>
        </div>
        <div className="settings-summary-card">
          <span>CNPJs cadastrados</span>
          <strong>{companies.length}</strong>
          <small>Um cadastro por estabelecimento</small>
        </div>
      </section>

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <div>
            <h2>Estabelecimentos cadastrados</h2>
            <p>Consulte e mantenha os dados de identificação das empresas.</p>
          </div>
          <span className="settings-muted-count">{companies.length} cadastrados</span>
        </div>
        <CompanyTable companies={companies} onEdit={(company) => setDialog(company)} />
      </section>

      <div className="settings-info-banner">
        <span aria-hidden="true">i</span>
        <p><strong>Ambiente demonstrativo.</strong> Os cadastros e alterações existem apenas nesta sessão do navegador. A persistência e a validação cadastral serão implementadas no backend.</p>
      </div>

      {dialog && (
        <CompanyDialog
          company={dialog.mode === 'new' ? null : dialog}
          onClose={() => setDialog(null)}
          onSave={saveCompany}
        />
      )}
    </>
  );
}

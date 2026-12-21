const workspaceLinks = [
  { glyph: '⌂', label: 'Visão geral', page: 'overview' },
  { glyph: '⇄', label: 'Conciliação', page: 'conciliation' },
  { glyph: '▤', label: 'Movimentações', disabled: true },
  { glyph: '▧', label: 'Relatórios', disabled: true },
];

const configurationLinks = [
  { glyph: '▦', label: 'Empresas e contas', page: 'companies' },
  { glyph: '⚙', label: 'Preferências', page: 'preferences' },
];

function NavLink({ glyph, label, active = false, disabled = false, onClick }) {
  return (
    <button
      className={`nav-link${active ? ' active' : ''}${disabled ? ' nav-link-disabled' : ''}`}
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      title={disabled ? 'Funcionalidade prevista para uma próxima etapa' : label}
    >
      <span className="glyph" aria-hidden="true">{glyph}</span>
      <span>{label}</span>
      {disabled && <small className="nav-upcoming">Em breve</small>}
    </button>
  );
}

export function Sidebar({ currentPage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="nav-caption">WORKSPACE</div>
      {workspaceLinks.map((item) => (
        <NavLink
          key={item.label}
          {...item}
          active={item.page === currentPage}
          onClick={() => onNavigate(item.page)}
        />
      ))}
      <div className="nav-caption" style={{ marginTop: 23 }}>CONFIGURAÇÃO</div>
      {configurationLinks.map((item) => <NavLink key={item.label} {...item} active={item.page === currentPage} onClick={() => onNavigate(item.page)} />)}
      <div className="sidebar-bottom">Concilia · React 0.2<br />Módulo de conciliação ativo</div>
    </aside>
  );
}

export function MobileNavigation({ currentPage, onNavigate }) {
  const links = [
    { glyph: '⌂', label: 'Início', page: 'overview' },
    { glyph: '⇄', label: 'Conciliação', page: 'conciliation' },
    { glyph: '▦', label: 'Empresas', page: 'companies' },
    { glyph: '⚙', label: 'Preferências', page: 'preferences' },
  ];
  return (
    <nav className="mobile-nav" aria-label="Navegação principal">
      {links.map((item) => (
        <button
          key={item.label}
          className={`mobile-nav-link${item.page === currentPage ? ' active' : ''}${item.disabled ? ' mobile-nav-link-disabled' : ''}`}
          type="button"
          onClick={item.disabled ? undefined : () => onNavigate(item.page)}
          disabled={item.disabled}
          title={item.disabled ? 'Funcionalidade prevista para uma próxima etapa' : item.label}
        >
          <span aria-hidden="true">{item.glyph}</span>
          <small>{item.label}</small>
        </button>
      ))}
    </nav>
  );
}

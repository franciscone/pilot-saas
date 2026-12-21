const workspaceLinks = [
  ['⌂', 'Visão geral'],
  ['⇄', 'Conciliação'],
  ['▤', 'Movimentações'],
  ['▧', 'Relatórios'],
];

const configurationLinks = [
  ['▦', 'Empresas e contas'],
  ['⚙', 'Preferências'],
];

function NavLink({ glyph, label, active = false }) {
  return (
    <a
      className={`nav-link${active ? ' active' : ''}`}
      href="#"
      onClick={(event) => event.preventDefault()}
      aria-current={active ? 'page' : undefined}
    >
      <span className="glyph" aria-hidden="true">{glyph}</span>
      {label}
    </a>
  );
}

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="nav-caption">WORKSPACE</div>
      {workspaceLinks.map(([glyph, label]) => (
        <NavLink key={label} glyph={glyph} label={label} active={label === 'Conciliação'} />
      ))}
      <div className="nav-caption" style={{ marginTop: 23 }}>CONFIGURAÇÃO</div>
      {configurationLinks.map(([glyph, label]) => (
        <NavLink key={label} glyph={glyph} label={label} />
      ))}
      <div className="sidebar-bottom">Concilia · React 0.1<br />Dados demonstrativos</div>
    </aside>
  );
}

export function MobileNavigation() {
  const links = [['⌂', 'Início'], ['⇄', 'Conciliação'], ['▤', 'Movimentos'], ['▧', 'Relatórios']];
  return (
    <nav className="mobile-nav" aria-label="Navegação principal">
      {links.map(([glyph, label]) => (
        <a
          key={label}
          className={`mobile-nav-link${label === 'Conciliação' ? ' active' : ''}`}
          href="#"
          onClick={(event) => event.preventDefault()}
        >
          <span aria-hidden="true">{glyph}</span>
          <small>{label}</small>
        </a>
      ))}
    </nav>
  );
}

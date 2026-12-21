export default function Header({ onLogout }) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brandmark">c.</div>
        <div className="brandname">concilia<span>.</span></div>
      </div>
      <div className="top-context">Painel financeiro</div>
      <div className="top-right">
        <span className="env">AMBIENTE DEMONSTRATIVO</span>
        <button className="top-logout" type="button" onClick={onLogout}>Sair <span aria-hidden="true">↗</span></button>
        <div className="avatar" aria-label="Usuário demonstrativo">TE</div>
      </div>
    </header>
  );
}

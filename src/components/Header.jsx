export default function Header() {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brandmark">c.</div>
        <div className="brandname">concilia<span>.</span></div>
      </div>
      <div className="top-context">Painel financeiro</div>
      <div className="top-right">
        <span className="env">AMBIENTE DEMONSTRATIVO</span>
        <span>Ajuda</span>
        <div className="avatar" aria-label="Usuário Matheus Franciscone">MF</div>
      </div>
    </header>
  );
}

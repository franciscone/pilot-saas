import { useState } from 'react';

const DEMO_USER = 'teste';
const DEMO_PASSWORD = 'teste';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (username.trim() === DEMO_USER && password === DEMO_PASSWORD) {
      setError('');
      onLogin();
      return;
    }
    setError('Usuário ou senha incorretos. Confira as credenciais de demonstração.');
  };

  return (
    <main className="login-screen">
      <section className="login-shell" aria-label="Acesso ao Concilia">
        <div className="login-brand-panel">
          <div className="login-brand-top">
            <span className="login-brand-mark">c.</span>
            <span className="login-brand-name">concilia<span>.</span></span>
          </div>
          <div className="login-brand-copy">
            <span className="login-eyebrow"><i /> PLATAFORMA FINANCEIRA</span>
            <h1>Clareza para cada movimento.</h1>
            <p>Uma visão organizada das suas conciliações, recebimentos e pontos de atenção.</p>
          </div>
          <div className="login-orbit login-orbit-one" />
          <div className="login-orbit login-orbit-two" />
          <div className="login-brand-footer"><span>CONCILIAÇÃO FINANCEIRA</span><span>AMBIENTE DEMONSTRATIVO</span></div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-heading">
            <span className="login-form-kicker">BEM-VINDO AO CONCILIA</span>
            <h2>Acesse sua conta</h2>
            <p>Entre para acompanhar a operação financeira.</p>
          </div>

          <form className="login-form" onSubmit={submit}>
            <label className="login-field">
              <span>Usuário</span>
              <input
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Digite seu usuário"
                required
              />
            </label>
            <label className="login-field">
              <span>Senha</span>
              <div className="login-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Digite sua senha"
                  required
                />
                <button type="button" className="login-password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </label>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button className="login-submit" type="submit">Entrar <span aria-hidden="true">→</span></button>
          </form>

          <div className="login-demo-box">
            <div><span className="login-demo-dot" /><strong>Acesso para demonstração</strong></div>
            <p>Use as credenciais abaixo para conhecer o ambiente.</p>
            <div className="login-demo-credentials"><span>Usuário <b>teste</b></span><span>Senha <b>teste</b></span></div>
          </div>
          <p className="login-form-foot">Ao entrar, você acessa um ambiente com dados demonstrativos.</p>
        </div>
      </section>
      <footer className="login-page-footer">© {new Date().getFullYear()} Concilia · Protótipo de produto</footer>
    </main>
  );
}

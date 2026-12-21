# Concilia — React + Vite

Primeira migração da interface demonstrativa Concilia para React. O projeto mantém o layout atual, o calendário mensal, filtros, indicadores, exceções, lançamentos, detalhes, registro demonstrativo de revisão e exportação CSV.

> **Atenção:** os registros são fictícios. Nenhuma API está conectada. O frontend é público quando publicado no GitHub Pages; não coloque credenciais, tokens ou dados financeiros reais neste repositório.

## Requisitos

- Node.js `20.19+` ou `22.12+`.
- npm.

## Rodar localmente

```bash
npm install
npm run dev
```

O Vite mostrará o endereço local no terminal, normalmente `http://localhost:5173`. O primeiro `npm install` gera o `package-lock.json`; mantenha esse arquivo no Git para registrar também as versões das dependências indiretas.

## Validar a versão de produção localmente

```bash
npm run build
npm run preview
```

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `concilia`).
2. Envie todos os arquivos desta pasta para a branch `main`.
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment → Source**, selecione **GitHub Actions**.
5. A cada `push` na branch `main`, o workflow `.github/workflows/deploy.yml` instalará as dependências, criará o build e publicará o site.
6. A URL ficará no formato `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

O `vite.config.js` identifica automaticamente o nome do repositório no GitHub Actions e ajusta o caminho base. Para domínio customizado, a configuração pode ser ajustada para usar `/` e incluir o arquivo `CNAME`.

## Estrutura

```text
src/
├── components/
│   ├── AutomationStrip.jsx
│   ├── CalendarView.jsx
│   ├── DetailDialog.jsx
│   ├── ExceptionsList.jsx
│   ├── FilterBar.jsx
│   ├── Header.jsx
│   ├── Metrics.jsx
│   ├── Navigation.jsx
│   ├── SidePanel.jsx
│   ├── Status.jsx
│   └── TransactionsTable.jsx
├── data/
│   └── records.js
├── styles/
│   ├── global.css
│   └── react-overrides.css
├── utils/
│   └── format.js
├── App.jsx
└── main.jsx
```

## Próxima etapa técnica

Quando a interface estiver aprovada, o próximo passo é substituir `src/data/records.js` por chamadas a uma API de backend. A autenticação, regras de acesso por usuário/CNPJ e credenciais das cinco fontes devem ficar no backend, nunca no GitHub Pages.

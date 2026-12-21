# Concilia — React + Vite

Primeira migração da interface demonstrativa Concilia para React. O projeto mantém o layout atual, o calendário mensal, filtros, indicadores, exceções, lançamentos, detalhes, registro demonstrativo de revisão, relatórios exportáveis e cadastro de empresas.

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
├── features/
│   └── preferences/
│       ├── domain/
│       │   └── preferencesConfig.js
│       ├── application/
│       │   └── usePreferences.js
│       ├── infrastructure/
│       │   └── preferencesStorage.js
│       └── ui/
│           ├── Preferences.jsx
│           └── preferences.css
├── components/
│   ├── AutomationStrip.jsx
│   ├── Companies.jsx
│   ├── Reports.jsx
│   ├── CalendarView.jsx
│   ├── DetailDialog.jsx
│   ├── ExceptionsList.jsx
│   ├── FilterBar.jsx
│   ├── Header.jsx
│   ├── Login.jsx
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

## KPIs da visão geral

O painel consolida indicadores diretamente dos registros carregados em `src/data/records.js`. Fórmulas usadas nesta versão:

- **Valor esperado:** soma de `expected`.
- **Valor identificado:** soma de `found`, incluindo correspondências parciais.
- **Cobertura financeira:** valor identificado ÷ valor esperado. Não significa que todos os lançamentos estejam concluídos.
- **Conciliações concluídas:** quantidade de registros com `status === "done"` ÷ quantidade total.
- **Saldo não identificado:** soma de `max(expected - found, 0)`.
- **Divergências em aberto:** saldo não identificado dos registros classificados como exceção.
- **Taxa de pendências / exceções:** quantidade de registros pendentes ou em exceção ÷ quantidade total.
- **Ticket médio esperado:** valor esperado ÷ quantidade de lançamentos.

A taxa de conciliação automática, o tempo médio de resolução e o envelhecimento das exceções não são exibidos como KPIs nesta etapa. Para calculá-los com precisão, o modelo precisará registrar o método de correspondência e datas/eventos de abertura, tentativa, revisão e resolução.

Referências consultadas para seleção dos indicadores:

- J.P. Morgan, *Performance Measurement in Treasury*: https://www.jpmorgan.com/content/dam/jpm/commercial-banking/insights/corporate-treasury-consulting/804632_Performance-Measurement-In-Treasury_ADA.pdf
- HighRadius, *23 KPIs for Shared Services*: https://www.highradius.com/resources/ebooks/23-kpis-for-shared-services-from-process-manager-to-strategic-leader/
- Billtrust, *Measuring Cash Flow Performance across AR Functions*: https://www.billtrust.com/resources/blog/accounts-receivable-performance-targets-by-function
- ReconFlow, *Reconciliation KPIs for finance and payment teams*: https://www.thereconflow.com/guides/reconciliation-kpis/

## Configurações do workspace

A interface inclui as telas demonstrativas **Empresas** e **Preferências**.

- Empresas: cadastro e edição local dos estabelecimentos. Contas financeiras não fazem parte desta versão.
- Fontes de dados utilizadas na conciliação: Prater, Keeta, iFood, Getnet e Rede. As integrações ainda não estão conectadas.
- Preferências: idioma, fuso horário, moeda, formato de data, parâmetros demonstrativos de conciliação e notificações.
- Login inicial demonstrativo: usuário `teste`, senha `teste`; a sessão permanece ativa na aba do navegador até sair ou fechar a sessão.
- Desempenho por fonte: tabela no desktop e cartões responsivos em telas estreitas.

Os cadastros são demonstrativos e locais; as preferências salvas ficam armazenadas no navegador atual. O login também é apenas uma barreira visual demonstrativa: as credenciais estão no código público do frontend e podem ser descobertas ou contornadas. GitHub Pages não oferece autenticação de servidor. Antes de usar dados reais ou abrir acesso a clientes, será necessário implementar autenticação no backend, autorização por usuário/CNPJ e armazenamento seguro. Não inserir senhas reais, tokens ou dados bancários completos nesta versão.


## Relatórios exportáveis

A área Relatórios disponibiliza arquivos CSV compatíveis com Excel: resumo gerencial, lançamentos detalhados, pendências e divergências, desempenho por fonte e consolidado diário. Os filtros de período e origem são aplicados aos arquivos exportados. Os relatórios usam os registros demonstrativos presentes no frontend; não incluem trilha de auditoria com usuário/data porque esses eventos ainda não são armazenados.


### Preferências

A área de Preferências está organizada por responsabilidade em `src/features/preferences`: regras e configuração padrão em `domain`, fluxo de alteração e salvamento em `application`, persistência local isolada em `infrastructure` e interface em `ui`. As alterações salvas são armazenadas apenas no navegador atual (`localStorage`); a aplicação real por usuário e a sincronização entre dispositivos dependem do backend.

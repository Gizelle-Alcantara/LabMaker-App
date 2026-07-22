# Lab Maker — protótipo (multi-arquivo)

Protótipo front-end (HTML + CSS + JavaScript puro, sem build step) do sistema de
agendamento e solicitações do espaço Maker, separado por responsabilidade para
facilitar a implementação por uma equipe de desenvolvimento.

## Como rodar

Os arquivos JS usam ES Modules (`import`/`export`), então o navegador precisa
carregá-los via **http://**, não `file://`. Qualquer servidor estático simples
resolve:

```bash
# opção 1 — Python (já vem instalado na maioria dos sistemas)
python3 -m http.server 8000

# opção 2 — Node
npx serve .
```

Depois abra `http://localhost:8000` (ou a porta indicada) no navegador.
Recomenda-se testar com as ferramentas de dispositivo móvel do navegador
(largura ~390–430px), já que a interface foi desenhada mobile-first.

## Estrutura de pastas

```
index.html                 shell HTML — só a marcação base, sem lógica
assets/
  logo-senai.png             logo do SENAI, usada como ícone (favicon) e na marca
css/
  styles.css                todo o CSS da aplicação (design tokens em :root)
js/
  app.js                     ponto de entrada — dispara o primeiro render()
  config.js                   ⚠️ senha de demonstração do administrador (ver
                              aviso de segurança abaixo)
  constants.js               dados estáticos (dias da semana, meses, etapas do Kanban)
  utils.js                   funções puras de data/formatação/DOM (sem estado)
  icons.js                   ícones SVG inline usados nas telas
  state.js                   fonte única de verdade: estado da aplicação + dados
                              semente + helpers de notificação e de relatório
  handlers.js                delegação de eventos: clique em botões e envio de
                              formulários — é aqui que o estado é alterado
  render/
    index.js                 orquestrador: monta a casca do app, decide qual
                              tela renderizar, expõe render() e setToast()
    welcome.js                tela inicial de boas-vindas (seleção de perfil:
                              Solicitante / Administrador), sem topbar/nav
    adminGate.js               painel de senha exibido ao tentar entrar como
                              Administrador (pela tela inicial ou pelo topo)
    layout.js                topo (logo, sino de notificações, alternância
                              de perfil) e navegação inferior
    home.js                  tela "Início" de cada perfil (cards de
                              Agendamentos/Solicitações/Relatórios)
    agenda.js                módulo de Agendamentos (calendário + painéis de
                              solicitante/administrador)
    solicitacoes.js           módulo de Solicitações (Kanban + formulário de
                              nova solicitação)
    relatorios.js             módulo de Relatórios (admin): período, tipos de
                              dado, prévia e histórico de envios
```

## Como o app funciona (padrão usado)

É um padrão bem simples de "estado central + render total":

1. Tudo que muda entre telas mora em `state` (`js/state.js`).
2. `render()` (`js/render/index.js`) lê o `state` inteiro e reconstrói o HTML
   de `#root` a cada mudança.
3. Depois de cada `render()`, `attachHandlers()` (`js/handlers.js`) religa os
   eventos de clique/formulário nos elementos recém-criados.
4. Um evento (clique, submit) muda o `state` e chama `render()` de novo.

Não há dependência de nenhum framework — isso facilita portar para React/Vue
mais tarde (cada `render*()` vira um componente, e `state` vira o estado do
componente ou de uma store), mas também funciona como está, sem build step.

## Senha do administrador (⚠️ apenas demonstração)

O acesso ao perfil Administrador — pela tela inicial ou pelo alternador rápido
no topo — agora pede uma senha antes de liberar a entrada. Para este
protótipo, a senha de demonstração é:

```
senai123
```

Ela está definida em `js/config.js` e é **apenas para fins de demonstração**.
Como é uma checagem feita inteiramente no navegador, qualquer pessoa consegue
ler essa senha no código-fonte ou nas ferramentas de desenvolvedor — **não é
segurança real**. Numa implementação de produção, substitua a comparação em
`js/handlers.js` (ação `submit-admin-gate`) por uma chamada de login real ao
backend (ex.: `POST /api/login`), com a senha validada e o hash armazenado no
servidor, nunca comparada no JavaScript do cliente.

## O que é simulado (precisa de backend real)

Este protótipo roda inteiramente na memória do navegador — ao recarregar a
página, tudo volta aos dados de exemplo (seed) definidos em `js/state.js`.
Para uma implementação real, os pontos a substituir são:

- **`seedAvailability()` / `seedRequests()`** (`js/state.js`) → chamadas a uma
  API (ex.: `GET /api/availability`, `GET /api/requests`).
- **Criação de agendamento** (`submit-booking` em `js/handlers.js`) → `POST
  /api/bookings`.
- **Criação/edição de horários pelo admin** (`submit-add-slot`, `delete-slot`)
  → `POST`/`DELETE /api/availability`.
- **Criação de solicitação** (`submit-request`) → `POST /api/requests`.
- **Mudança de etapa no Kanban** (`move-request`) → `PATCH
  /api/requests/:id`.
- **Notificações** (`addNotification` em `js/state.js`) → hoje é só uma lista
  em memória; numa implementação real isso dispararia push/e-mail/SMS reais
  (ex. via fila de mensagens no backend) além de persistir a notificação.
- **Envio de relatório** (`submit-report` em `js/handlers.js`) → `POST
  /api/reports`, que geraria e enviaria o e-mail de fato (hoje só registra no
  histórico local).
- **Autenticação/perfis** — hoje o botão "Solicitante / Administrador" no topo
  só alterna uma flag local para permitir comparar as duas visões no mesmo
  protótipo. Numa implementação real isso viria de login/sessão, não de um
  botão.

## Fonte

As fontes (Space Grotesk, Inter, JetBrains Mono) são carregadas do Google
Fonts via `<link>` em `index.html`. Se o ambiente de produção não tiver acesso
à internet, baixe os arquivos `.woff2` e sirva localmente.

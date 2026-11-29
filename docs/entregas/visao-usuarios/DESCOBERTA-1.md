# DESCOBERTA-1 — Visão do ex-colaborador (USER)

Escopo aprovado: só ex-colaborador (painel, menu, /profile). Restrição: **nenhuma funcionalidade muda** (UX/layout apenas).
Fontes: 3 leituras `explore` (padrão RH, painel USER, shell/perfil) + conferência direta (marcada **[conf]**).

## 1. Referência visual (RH) — o que "o bonitinho" é de fato
- A home do RH é `home/templates/DashBoardAnswers.vue` (mesma usada pelo Admin). `home/company/*Card.vue` é legado (só em `DashBoardAnswersOld.vue`, sem import).
- Padrão de card: fundo branco, raio 5px, padding 20px, sombra `0 4px 4px rgba(0,0,0,.25)`, sem borda, gap 20px; layout flex-wrap (não grid).
- Título de card: Montserrat 700, 32px, `rgba(26,39,183,1)` (azul marca). Subtítulo 24px roxo/magenta.
- Paleta Quasar (`quasar.variables.scss`): primary `#15aa7c`, secondary `#1a27b7`, accent `#ff4690`, gradiente `#ff4690→#1a27b7`. O dashboard usa valores literais, não variáveis.
- Shell: toolbar branca, menu lateral branco (Nunito 700, `#454545`), fundo da página `#f5f6fa`.
- Falhas do próprio RH a **não copiar**: `width:100vw` (overflow horizontal), CSS sem `scoped`, `id="q-app"` repetido.

## 2. Hoje, para o ex-colaborador
**Painel (`HomeUser.vue`)**: coluna esquerda `UserCard` (col-3) com ~9 banners empilhados; direita: Boas-vindas, Agenda, Pesquisa, card Simulador + Perguntas frequentes (e-book), card Currículo + LinkedIn.
**Menu**: 2 itens (Simulador de entrevistas, Meus Pedidos); desktop em mini (57px, só ícones). Sem Início, Agenda, Pesquisa, Mentorias, Serviços ou Perfil.
**Perfil**: item "Perfil" do toolbar só mostra nome + Sair, sem link. **[conf]** `UserProfile.vue` vazio e nenhum link para `/profile` no `src`.

### Problemas por dor do usuário
| Dor | Evidências |
|---|---|
| Layout | Raios 15px (home), 5px (simulador), padrão Quasar (pedidos); 3 fundos em gradiente diferentes; títulos 2rem / 1.5rem, azul sólido vs gradiente; botões `#FF0080` com CSS inválido, `secondary`, e um `div` custom com raio 20px |
| Falta de padrão | 6 cores de banner no `UserCard` (azul, rosa, verde, gradiente, cinza, vermelho); `.bg-prepara-me-pink` redefinido como `#ff0080 !important`; 3 fontes (Nunito, Manrope, Montserrat); rótulos ora CAIXA ALTA ora normal; `UpdateMentoring` renderiza outro Toolbar |
| Falta de clareza | Pesquisa aparece 3× (popup, banner, card); simulador 2× + banner morto; "Meus Pedidos" mostra status cru (CREATED/PAID/RESCUED/EXPIRED); agenda vazia sem mensagem; "Ir para reunião" desabilitado sem explicação; cancelar = ícone de lixeira; texto fixo "3º trimestre, +500 respostas"; erros de digitação ("destualizado", "Curriculo") |
| Praticidade | Chegar a Agenda/Pesquisa/Mentorias só pelo painel; título "Prepara.me" não é link para o início; calendário de mentoria coletiva substitui a home sem botão de voltar; menu mobile exige abrir ☰ (2 cliques) |

### Código morto / sem efeito (seguro tratar na limpeza visual)
`OrdersList`, `OrderBanner`, `EventScheduleMobile` não importados; `IndividualMentorshipCard` com `v-if="false"`; banner do simulador no `UserCard` nunca aparece (`simulator` nunca é atribuído).

## 3. O que NÃO pode mudar (contratos)
- Endpoints: `users/:id`, `users/products`, `companies/employees?userId`, `specialists/schedule`, `mentoring/*`, `users/updateLaborRiskAlert`, `clicks`, `orders`.
- `localStorage` (`userId`, `userType`, `token`, `companyId`, `surveyAnswered`, `surveyPopupShowed`, etc.), logout, evento `toogleMenu`.
- Rotas existentes e guards (`/survey`, `/products/schedule/:id`, `/mentoring/update`, `/interviewSimulator*`, `/orders`, `/ProductList`).
- Regras de exibição (plano de aposentadoria, patrocínio, pesquisa respondida, produto agendável).
- Detecção por user-agent (`mobileAndTabletCheck`).

## 4. Lacunas
- Nenhuma tela foi renderizada: todo o visual é inferido do código.
- Não lidos em detalhe: `InterviewSimulator.vue`, `MentoringExchange.vue`, `NPSSurvey`.
- Guard `userTypes` em `router/index.js` hoje não bloqueia ninguém; não mexer.
- Não há workbook `.ai/`; o padrão será derivado do RH e documentado na SPEC.
- Correção: `/productList` **não** é bug (rota `/ProductList`, vue-router case-insensitive).

## 5. Decisões que dependem do usuário
1. Menu do USER: ganhar atalhos de navegação?
2. `/profile`: preencher com dados já disponíveis (leitura) e linkar no dropdown?
3. Pesquisa 3×: manter os 3 pontos de entrada ou consolidar visualmente?

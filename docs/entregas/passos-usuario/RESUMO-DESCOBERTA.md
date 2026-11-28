# Resumo da Descoberta — passos novos da área do usuário

- **Pedido original:** "quero fazer os passos novos conforme ali. preciso planejar e fazer isso." Referência: protótipo Lovable da área do usuário (zip `d4a60715-267c-4cc3-ab09-7d6b0d9c1408`), preview `/mentorias-coletivas`. Plano aprovado em 2026-11-28: fatia 1.
- **Objetivo de negócio:** o ex-colaborador encontra os próximos passos da recolocação no menu, no mesmo desenho do protótipo, usando o que o sistema já grava. A estrela-guia do protótipo (voltar ao trabalho, “Me Recoloquei” / “Estou Empreendendo”) fica como norte; esta fatia não cria essa confirmação.
- **Atores / sistemas envolvidos:** usuário logado tipo USER (ex-colaborador). Front `preparame-platform` (Vue 2 + Quasar 1). API já consumida por axios (`baseApiUrl`). Admin e especialista não mudam de menu.
- **Gatilho:** o usuário entra na área logada e escolhe um passo no menu.
- **O que muda (esperado):**
  1. Menu USER passa a listar os passos do protótipo. Itens marcados “Em breve” no protótipo aparecem no menu e não abrem página.
  2. Passos que o protótipo trata como prontos ganham entrada clara. Onde já existe tela, o menu aponta para ela. Onde a ação está só na home, vira página que reusa a mesma API.
  3. Mentorias coletivas: página de lista e detalhe com as sessões reais (`GET mentoring`) e inscrição real (`POST mentoring/addParticipant`). Não usar o catálogo fictício do protótipo (temas semanais, vagas e mentores de mentira).
  4. Minhas mentorias: página com o que a agenda já junta — individual `GET specialists/schedule` (status `UNAVAILABLE`) e coletiva `GET mentoring/schedule-list`. Sem documentos para download: o front não tem esse contrato.
  5. Agendar mentoria individual: o menu leva à rota que já existe por produto (`/products/schedule/:productId` → `ScheduleSpecialistsList.vue`). A grade seg–sex é a de `src/components/platform/scheduleProducts/Schedule.vue`, montada no cliente a partir de `dateSchedule` (`GET specialists/schedule-to-user`). Não é a agenda da home (`home/templates/Schedule.vue`), que só lista o que já foi marcado. Os tipos do submenu são os produtos `SCHEDULED` do usuário, não a lista fixa de seis nomes do protótipo. Feito = `product.scheduled`.
  6. Avaliar empresa continua `/survey`. Simulação continua `/interviewSimulatorPresentation`. Perfil continua `/profile` (`UserProfile.vue`; atalho em `Toolbar.vue`). Sair continua `logout()` em `Toolbar.vue` e `ToolbarMobile.vue`, que volta para `/login`.
  7. Dúvidas sobre a rescisão: página no lugar do diálogo. A ação continua `PUT users/updateLaborRiskAlert` (pede contato; uma vez). O quadro de status e o histórico de dúvidas do protótipo não entram: não há API disso no front.
  8. “Meus Pedidos” permanece no menu. O protótipo não mostra, e tirar esconderia uma função que já funciona.
  9. A home (cards, agenda, apoio) permanece. Esta fatia não apaga atalhos da home.
- **Fora de escopo (conhecido até aqui):** páginas completas de Banco de Talentos, Autogestão da Carreira, Canal de Denúncia, Indicação de Vagas, Dicas de Livros e Meu Próximo Passo. Backend novo, vagas restantes, documentos da mentoria, fila de dúvidas com status, confirmação “Me Recoloquei”, menu de admin/especialista/RH, copiar o código React.
- **Restrições / dependências:** sem pasta `.ai/`; padrões em `.cursor/rules` e `docs/`. Backend não está neste repositório. Inscrição coletiva exige `adept` (empresa no `localStorage`) e sessão futura; o calendário atual zera `available` só pela data (`ExternalUserMentoringSchedule.vue`). Plano aposentadoria já esconde parte da home; o menu novo não pode reabrir o que esse plano esconde sem regra própria — na fatia 1 o menu não recria essas travas além do que a tela de destino já faz.
- **ROI / benefício esperado:** N/A — ainda não estimado. Benefício qualitativo: o usuário acha o passo sem depender do bloco “Disponível agora”.
- **Classificação preliminar:** feat

## Evidências conferidas neste chat

| Afirmação | Onde |
|---|---|
| Menu USER só tem simulador e pedidos | `src/components/platform/navMenu/menuConfig.js` linhas 90–102 |
| Inscrição coletiva real | `ExternalUserMentoringSchedule.vue` `POST mentoring/addParticipant`; `available` recalculado pela data nas linhas 94–104 |
| Agenda junta individual e coletiva | `src/components/platform/home/templates/Schedule.vue` linhas 107–119 |
| Grade individual já existe | `scheduleProducts/ScheduleSpecialistsList.vue` chama `specialists/schedule-to-user`; `scheduleProducts/Schedule.vue` mostra `day.header.weekDay` |
| Dúvida de rescisão é um alerta único | `UserCard.vue` `PUT users/updateLaborRiskAlert` |
| Perfil e sair já existem fora do menu USER | `Toolbar.vue`: push `/profile` e `logout()` |
| Itens “em breve” do protótipo não têm jornada USER | busca no front; `ExternalUserTalentBank.vue` não está montado na home |

## Frentes de leitura

- Home e menu: [Mapa da home do usuário](96aabc9b-99bd-4367-b6aa-49bda8fba5ed)
- Mentorias coletivas: [Contrato de mentorias coletivas](ea1109e7-1dc5-49c0-856e-5faee1568ecd)
- Agenda individual: [Como agenda a mentoria individual](02ca3074-0a0c-4765-a367-fe3d65722f7c)
- Jornadas prontas: [Telas prontas já existentes](49c9bff2-1c89-49e1-a9b3-4850406cd991)

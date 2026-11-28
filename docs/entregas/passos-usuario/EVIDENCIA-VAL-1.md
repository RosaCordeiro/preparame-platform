# Evidência VAL-01 a VAL-13 — 2026-11-28

Ambiente: front `http://localhost:8080` (Quasar dev) e API `http://localhost:3334`. Usuários de teste locais. Sem gravação de inscrição nem de alerta novo.

| ID | Resultado | Evidência |
|----|-----------|-----------|
| VAL-01 | passou | Menu do Colaborador Teste 1 na ordem da RN-01. Seis itens com “Em breve”. |
| VAL-02 | passou | Clique em Banco de Talentos manteve `#/platform`. |
| VAL-03 | passou | `#/passos/mentorias-coletivas` listou sessões reais (título, mentor, data). Texto da página sem “restantes”. |
| VAL-04 | bloqueado | Nenhuma sessão com data futura neste ambiente (31 sessões, a mais nova em 29/07/2026). POST não foi chamado. |
| VAL-05 | passou | Sessão passada: botão Participar com `disabled` e `aria-disabled=true`. |
| VAL-06 | passou no vazio | Colaborador 1 e 2: “Você ainda não tem mentorias marcadas.” Sem ação de download. O ramo com itens individual e coletiva não tinha dado. |
| VAL-07 | bloqueado | Os dois usuários: “Não há produto para agendar.” Não houve produto livre para abrir a grade. |
| VAL-08 | bloqueado | Mesma lista vazia. Não houve produto com horário marcado para mostrar “Agendamento realizado”. |
| VAL-09 | passou | Texto “Não há produto para agendar.” |
| VAL-10 | passou na tela | Colaborador 1 (sem alerta): parágrafo e botão Confirmar em `#/passos/duvidas-rescisao`. O PUT não foi disparado, para não gravar alerta permanente. |
| VAL-11 | passou | Colaborador 2 com `laborRiskAlert=ALERT`: só “Seu pedido de contato já foi registrado.” Sem botão Confirmar. |
| VAL-12 | passou | Avaliar Empresa → `#/survey`. Simulação → `#/interviewSimulatorPresentation`. Perfil → `#/profile`. Pedidos → `#/orders`. Sair → `#/login`. Início já estava em `#/platform`. |
| VAL-13 | passou | Home do Colaborador 1 manteve calendário de coletivas, outros serviços, trocar serviços, diálogo de dúvidas e os cartões de apoio. |

Nenhuma falha de comportamento. Três cenários ficaram sem o dado que o caso feliz pede (sessão futura, produto agendável, mentoria já marcada).

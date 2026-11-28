# Briefing para testar em chat novo

Cole este arquivo num chat novo. Esse chat não viu a construção. A tarefa é usar a área do ex-colaborador e dizer se o que está na tela bate com o prometido.

## O que foi prometido

Menu do usuário com os passos do protótipo, mais Meus Pedidos. Seis itens aparecem como “Em breve” e não abrem página. Quatro páginas novas usam o que o sistema já grava:

- Mentorias coletivas: sessões reais. Participar só com empresa, sessão que não passou e pessoa ainda não inscrita. Sem vagas restantes.
- Minhas mentorias: horários já marcados, individual e coletiva. Sem download.
- Agendar mentoria individual: produtos que se agendam. Sem horário, abre a grade que já existe. Com horário, “Agendamento realizado”.
- Dúvidas sobre a rescisão: um pedido de contato. Se já foi feito, a página só avisa.

Início, pesquisa, simulador, perfil, pedidos e sair continuam no destino de hoje. A home não perde os botões.

## Onde olhar

- App: http://localhost:8080
- Infográfico do resultado: `docs/entregas/passos-usuario/INFOGRAFICO-1-resultado.html`
- Pacote: `docs/entregas/passos-usuario/PACOTE-1-v2.md`
- Evidência já colhida: `docs/entregas/passos-usuario/EVIDENCIA-VAL-1.md`

## Roteiro

1. Entrar com um usuário USER (há perfis de teste na tela de login, se o acesso rápido estiver ligado).
2. Abrir o menu e conferir a ordem e os seis “Em breve”. Clicar num “Em breve” não pode trocar a página.
3. Abrir Mentorias coletivas, Minhas mentorias, Agendar mentoria individual e Dúvidas sobre a rescisão.
4. Abrir Início, Avaliar Empresa, Simulação, Meu Perfil, Meus Pedidos e Sair.
5. Voltar à home e ver se calendário de coletivas, outros serviços, trocar serviços e dúvidas continuam lá.

## O que já se sabe do ambiente

Em 2026-11-28, com Colaborador Teste 1 e 2: menu, “Em breve”, lista real de coletivas, botão Participar desligado em sessão passada, lista vazia de minhas mentorias, “Não há produto para agendar”, pedido de contato já registrado no Colaborador 2, e os destinos antigos. Não havia sessão futura nem produto agendável, então esses dois casos felizes não foram vistos.

## O que devolver neste chat de origem

Lista do que não bate. Se tudo bate, escreva que o resultado confere.

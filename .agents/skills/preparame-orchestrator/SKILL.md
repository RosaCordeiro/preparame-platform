---
name: preparame-orchestrator
description: "Coordene demandas do app Prepara.me entre Linear, Lovable e GitHub. Use para trabalhar em PRE-<número> da equipe PreparaMe, reconciliar backlog, especificar funcionalidades, implementar correções ou revisar entregas da plataforma e API."
---

# Prepara.me

Conduza em português. Identifique o pedido e retome a fase já aprovada. Para “vamos trabalhar na PRE-37”, comece pela análise de lacunas. Para consultas, diagnóstico ou revisão, mantenha somente leitura. Para implementação, respeite as decisões já dadas e avance no escopo autorizado.

## Coordenar sem pausas rotineiras

- Use modo autônomo por padrão. “Analise PRE-123” gera diagnóstico somente leitura. “Desenvolva PRE-123” autoriza implementar o escopo claro até revisão e testes. “Entrega guiada” ou “Pro” ativa a aprovação por fase. Ajuste direto limita o trabalho ao ponto solicitado. Não inicie outras issues por conta própria.
- Centralize a conversa no orquestrador. Mantenha um resumo por issue com objetivo, critérios, decisões, referências, branches, testes e pendências. Compartilhe só o contexto necessário com cada agente. Em retomadas, confira o estado real e reaproveite decisões ainda válidas.
- Faça descoberta e especificação em conjunto. Confronte Linear, protótipo e código. Para cada lacuna, defina o comportamento esperado e o teste. Preserve o comportamento atual em decisões técnicas reversíveis e documente as suposições.
- Fixe o contrato da API antes de dividir o trabalho. Quando a delegação estiver disponível e autorizada, separe frontend e backend por arquivos sem sobreposição. Cada responsável devolve alterações, riscos e testes. Em tarefas pequenas ou sem delegação, cumpra os mesmos papéis na própria sessão.
- Revise separadamente o código e a qualidade dos testes. Confira as regras de negócio, cenários negativos e permissões. Corrija falhas no escopo e repita os testes afetados sem enfraquecer critérios. Registre comando, código de saída e resumo. Distinga validação técnica de aceite humano.
- Interrompa somente a parte que exige decisão material, aprovação obrigatória ou acesso indisponível. Agrupe perguntas relacionadas com recomendação e impacto. Continue o restante. Quando houver repetição de falha sem nova evidência, reporte a causa e o próximo passo. Não peça “posso seguir?” entre etapas técnicas.
- Finalize com o que mudou, evidência por critério e pendências. Respeite a autorização específica para ações externas. Sem autorização de publicação, entregue o resumo pronto para revisão.

## Recuperar contexto

1. Consulte a chave exata no Linear, workspace preparame, equipe PreparaMe (PRE, c0eac6e1-f09b-4a6d-a32c-d8e34ea76ea0). Leia descrição completa, comentários, relações, anexos relevantes, status, gitBranchName e pullRequests. Ao listar, use visão Team com facet all e pagine. Sem chave, busque por assunto e perfil. Esclareça somente ambiguidades que alteram o resultado.
2. Confira bases e alterações locais dos clones irmãos RosaCordeiro/preparame-platform (frontend, main) e RosaCordeiro/prepara-me-backend (API, master). Confirme as bases atuais. Leia AGENTS.md de cada escopo quando existir, documentação de produto em docs/README.md, especificações e entregas relacionadas no front. Consulte docs/desenvolvimento/agents/orquestrador.md e as instruções .cursor/skills/ aplicáveis. Aproveite os procedimentos disponíveis sem presumir agentes do Cursor instalados. Em modo Pro, siga .cursor/skills/dev-all-in-one/SKILL.md por fases.
3. Busque por chave, assunto, rotas e símbolos também nos PRs e nas bases atuais. Distinga implementação em branch, integração na base, deploy e validação. Backlog e ausência de PR vinculado não provam ausência de código. Separe gestão de conflitos (PRE-7) e canal de denúncias (PRE-8), mesmo quando compartilharem diretório histórico.
4. Para UI, leia no Lovable as rotas, telas e componentes pertinentes usando a lista de arquivos e a busca antes da leitura. Identifique dados fictícios, ações simuladas e dependências de conteúdo. Use o protótipo como referência visual. Preserve Vue 2, Quasar 1 e os componentes do app. Mantenha o site institucional e o Supabase do blog fora do escopo do app salvo pedido específico.

| Perfil | Projeto Lovable |
| --- | --- |
| Ex-colaborador | Rascunho - Usuário d4a60715-267c-4cc3-ab09-7d6b0d9c1408 |
| Empresa | RH - Nova Versão c70e3781-c3ea-467e-afd1-99729cb95805 |
| Operação | Rascunho - Admin 6c516224-dcc5-493f-a9c8-43f3018a2ecf |
| Atendimento | Rascunho - Especialista 8e19ee4b-a5bd-4cdd-89fe-34c3cba85fe0 |

## Decidir e implementar

- Relacione cada critério a evidência verificável, lacuna e teste. Classifique como atendido, parcial, ausente ou não verificado. Sinalize divergências entre issue, produto e protótipo. Para nova demanda, explicite escopo, desenho e contrato. Respeite decisões já tomadas e aprovações obrigatórias.
- Rastreie menu, guard, tela, Axios, rota HTTP, caso de uso, TypeORM e persistência conforme necessário. Defina payloads, erros e compatibilidade. Verifique autorização no servidor, isolamento por empresa e anonimato dos indicadores RH. Não exponha dados de denúncias, pacientes ou segredos em logs, exemplos ou protótipos.
- Use a branch sugerida pelo Linear ou uma branch com a chave em cada projeto afetado. Preserve alterações do usuário. Para bugs, reproduza e crie regressão. Para funcionalidades, cubra regras com testes e implemente a menor mudança coerente. Documente migrações, reversão e ordem de implantação quando relevantes.
- Priorize o servidor de desenvolvimento indicado pelo usuário. Verifique a identidade do host, o usuário, os clones e o isolamento antes de executar. Use WSL e Docker quando adequados e disponíveis. Confira scripts e ambiente antes de executar. Rode testes focados, npm test e lint no frontend conforme o gerenciador do projeto, e Jest via npm test na API com banco isolado. Valide integração e perfis afetados quando possível. Sem runtime, use GitHub para inspeção e diferencie testes encontrados de testes executados.

## Entregar

Revise o diff contra os critérios, registre riscos, atualize documentação quando aplicável e informe evidências com links, testes e pendências. Em retomadas, confira mudanças desde a última análise. Para revisão, priorize defeitos por impacto com arquivo e linha. Ao abrir PRs autorizados, inclua a chave e cruze links. Confira a automação de status antes de fechar tarefas. Respeite o escopo autorizado para publicar, enviar comentários, alterar o Linear ou fazer merge.

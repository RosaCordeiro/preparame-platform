# ESTADO-1 — Canal de Denúncias (PRE-7 + PRE-8)

| Campo | Valor |
|-------|-------|
| Fase atual | 10 — Encerramento (parado no gate da SI) |
| Branch | `feat/canal-denuncias` (front e backend) |
| SPEC | `docs/especificacoes/SPEC-004-canal-denuncias.md` (verificado) |
| ARCH | `docs/arquitetura/ARCH-004-canal-denuncias.md` (aprovado) |
| SI | `docs/entregas/pre-7-pre-8-denuncias/SEGURANCA-SI.md` |
| VAL | `docs/especificacoes/VAL-004-resultado.md` (aprovado) |
| TEST | `docs/especificacoes/TEST-004-resultado.md` (Fase 7 aprovada) |
| REVIEW-TESTES | `docs/especificacoes/REVIEW-TESTES-004-resultado.md` (6 lacunas corrigidas em 2026-12-28; falta nova rodada do revisor) |
| DOC | `docs/especificacoes/DOC-004-resultado.md` (Fase 9 aprovada) |

## Decisões

- 2026-12-22: PRE-7 e PRE-8 viram um canal só.
- 2026-12-22: anônimo só para a empresa/RH; Admin vê o autor.
- 2026-12-22: RH vê totais por categoria com mínimo 5.
- 2026-12-22: categorias globais; só o autor resolve; B2C não registra.
- 2026-12-22: SPEC-004 aprovada; seguir para arquitetura.
- 2026-12-22: ARCH-004 aprovado; seguir para desenvolvimento.
- 2026-12-22: código do canal implementado e conferido no ambiente de teste.
- 2026-12-22: Fase 4 aprovada; review REVIEW-004 registrado.
- 2026-12-27: achados importantes do REVIEW-004 corrigidos e re-revisados.
- 2026-12-27: Fase 5 aprovada; seguir para aceite de negócio.
- 2026-12-27: VAL-01..10 passaram; Fase 6 aprovada; seguir para testes automáticos.
- 2026-12-27: Fase 7 executada; evidência em TEST-004.
- 2026-12-27: Fase 7 aprovada; seguir para revisão de testes.
- 2026-12-27: REVIEW-TESTES-004 registrado; veredito Corrigir testes.
- 2026-12-27: usuário seguiu para documentação, sem ter sido avisado dos gaps de cobertura.
- 2026-12-27: Fase 9 executada; evidência em DOC-004.
- 2026-12-27: Fase 9 aprovada; seguir para encerramento.
- 2026-12-28: lacunas de teste corrigidas a pedido do usuário; evidência em TEST-004.
- 2026-12-27: Backstage pulado (rede Clamed inacessível). Gate da SI impede o DoD.

## Pendências

- PENDENTE de pré-deploy sem aceite da SI: SI-2.3, SI-2.6, SI-4.1, SI-5.1, SI-5.3, SI-5.4, SI-5.6, SI-6.1, SI-6.2, SI-7.4.
- Go-live: SI-6.3, SI-7.1, SI-8.1, SI-8.2.
- Sem chamado SI: o usuário informou em 2026-12-28 que este projeto não usa chamado.
- Commit local autorizado em 2026-12-28. Envio ao GitHub autorizado e feito no mesmo dia, com o usuário ciente de que os repositórios respondem sem login.
- GitLab `origin` segue 403 sem credencial.

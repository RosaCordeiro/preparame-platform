# Canal de Denúncias

## Para quem é

- Ex-colaborador vinculado a uma empresa (perfil USER)
- Administrador da plataforma (perfil ADMIN)
- RH da empresa parceira (perfil COMPANY_ADMIN)

O especialista da Prepara.me não participa deste canal.

## O que é

O Canal de Denúncias é o espaço em que o ex-colaborador registra problemas com a empresa, com categoria e descrição. O registro fica anônimo para a empresa e para o RH. A Prepara.me (Admin) vê o autor. Só quem registrou pode marcar o problema como resolvido, e essa marcação grava a data.

O RH vê apenas totais por categoria da própria empresa, e só quando a categoria tem pelo menos 5 registros.

## Onde encontrar

A plataforma usa rotas com `#`. Depois do login:

| Perfil | Menu | Página |
|---|---|---|
| USER | Canal de Denúncia | `/#/canal-denuncia` |
| ADMIN | Categorias de Canal de Denúncias | `/#/whistleblowing-categories` |
| ADMIN | Registro de Canal de Denúncias | `/#/whistleblowing-reports` |
| COMPANY_ADMIN | Gestão de Conflitos e Canal de Denúncias | `/#/rh/canal-denuncias` |

No Painel Executivo do RH, os cards de gestão de conflitos, canal de denúncias e redução de risco trabalhista também abrem o relatório por categoria.

## O que cada perfil faz

### Ex-colaborador

1. Abre o Canal de Denúncia.
2. Se não tiver empresa vinculada, vê o bloqueio e não consegue gravar.
3. Escolhe uma categoria ativa, escreve a descrição e envia.
4. Vê só a própria lista.
5. Abre um registro e, se quiser, marca como resolvido. A data fica gravada. Não dá para reabrir.

### Administrador da plataforma

1. Cadastra categorias globais, edita o nome e ativa ou desativa.
2. Categoria inativa some do formulário do usuário; registros antigos permanecem.
3. Lista e abre registros com autor, empresa, categoria, descrição, status e datas.
4. Não marca o registro como resolvido.

### RH da empresa

1. Abre o relatório por categoria.
2. Vê só totais da própria empresa: total, resolvidos e abertos.
3. Categoria com 4 registros ou menos não aparece.
4. Não vê descrição, autor nem a lista de registros.

## Regras importantes

- Um canal só cobre conflito e denúncia.
- Categorias são globais, cadastradas pelo Admin. Não há lista inicial de categorias de negócio.
- O mínimo de 5 conta todos os registros da categoria na empresa, abertos e resolvidos.
- Resolução é irreversível neste MVP.
- “Dúvidas sobre a Rescisão” continua sendo outro fluxo, de pedido de contato.

## Relacionado com

- [Painel do ex-colaborador](painel-do-ex-colaborador.md)
- [Painel do RH da empresa](painel-do-rh-empresa.md)
- [Painel do administrador](painel-do-administrador.md)
- [SPEC-004](../especificacoes/SPEC-004-canal-denuncias.md)

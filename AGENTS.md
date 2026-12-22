<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Projeto Piloto — Rede social da CT

O produto é uma rede social semelhante ao Instagram para a CT. O sistema de envio, recebimento e gerenciamento de e-mails é o ponto de partida da migração. Priorize os fluxos sociais nas decisões de produto.

O escopo inclui login, cadastro, logout, navegação, perfis, feed, visualização de imagens e conteúdos, criação, edição e exclusão de publicações e duas funcionalidades adicionais úteis à comunidade. Confirme a escolha dessas duas funcionalidades antes de tratá-las como requisitos definidos.

## Como conduzir a tarefa

Antes de criar qualquer tela ou funcionalidade, sempre investigue se ela já existe no projeto. Se existir, adapte a implementação atual. Só crie uma nova quando não houver uma correspondente. Preserve o que já funciona e evite alterações desnecessárias fora do escopo.

- **Investigação:** leia as instruções aplicáveis, a rota, os consumidores, as dependências e os testes. Relate evidências com arquivo e linha. Separe fatos, hipóteses e lacunas. Preserve os arquivos.
- **Planejamento:** defina escopo, critérios de aceite, partes afetadas, dependências e testes. Separe o trabalho local do que exige contrato. Não implemente durante o planejamento.
- **Implementação:** altere apenas o necessário para a tarefa autorizada. Justifique novas abstrações, dependências ou mudanças de padrão. Evite estruturas paralelas e refatorações alheias ao pedido.
- **Revisão:** examine o diff e os critérios sem editar. Priorize problemas reproduzíveis por impacto. Sem base de comparação, registre a limitação antes de atribuir regressões.

## Migração de e-mails para publicações

1. Rastreie o fluxo antigo da página até tipos, schemas, actions, serviços, mappers e testes. Classifique o que é compartilhado, adaptável ou exclusivo de e-mail.
2. Explique por que cada reaproveitamento atende ao novo uso. Por exemplo, a confirmação de exclusão pode servir à interface de posts. A regra de impedir exclusão de mensagem já lida pertence ao e-mail.
3. Use nomes do domínio social nos novos fluxos. Adapte os consumidores em conjunto. Evite substituições globais, inclusive porque o e-mail ainda identifica usuários no login e cadastro.
4. Remova legado apenas dentro do escopo autorizado, depois de verificar referências, substituições e impacto. Não preserve uma função só por existir, nem apague automaticamente rotas ou testes.
5. Ao migrar a entrada para o feed, confira `DEFAULT_PRIVATE_ROUTE` em `src/lib/session-config.ts`, a raiz, o proxy, os links em `src/components/layout`, os redirecionamentos, as revalidações e os testes. Só aponte para destinos utilizáveis. Confira também os fluxos já migrados.

## Arquitetura e interface

- Next.js 16 com App Router e TypeScript estrito. Em `src/app`, `(auth)` agrupa login e cadastro e `(app)` reúne a área privada. Prefira Server Components para leitura. Restrinja `"use client"` às partes interativas que exigem estado, eventos ou APIs do navegador.
- Em `src/components`, procure primeiro em `ui`, `layout` e no domínio afetado. Componha elementos existentes, tipando as props. Use Tailwind CSS 4, o tema de `src/app/globals.css` e `cn` de `src/lib/cn.ts`. Preserve a identidade da CT, a legibilidade, o foco por teclado e a adaptação a celular, tablet e desktop.
- Para leitura, a página chama serviços em `src/services`. Mantenha o Axios no servidor, centralizado em `src/lib/api.ts`. Separe DTOs e modelos de interface em `src/types` e converta os dados em `src/services/mappers.ts` quando necessário.
- Para escrita, conecte o formulário à Server Action em `src/actions`. Valide no servidor com Zod 4 em `src/schemas` antes de chamar o serviço. Reutilize `useActionState`, `FormState` e os auxiliares de `src/lib/form-state.ts` e `src/lib/errors.ts`. Preserve redirecionamentos do Next.js e revalide apenas as telas afetadas após sucesso.
- Preveja carregamento, ausência de dados, sucesso e falha. Associe erros aos campos, preserve valores seguros e evite envios duplicados.

## API, sessão e segurança

O backend ainda está indisponível para a equipe do frontend. O código atual mostra o que o cliente espera. Antes de integrar, confirme método, endpoint, autenticação, payload, resposta e erros por operação. Não invente contratos nem transfira exceções HTTP de e-mails para posts.

Avance com interfaces, validação local e testes usando dados sintéticos identificados como mocks. Não apresente simulações como persistência ou prova de integração real. Registre o que falta confirmar.

Mantenha o cookie HTTP-only em `src/lib/session.ts` e use `authedRequest` de `src/services/http.ts` nas chamadas protegidas. O `src/proxy.ts` faz uma verificação preliminar de expiração. Valide sessão e permissões no servidor e exija autorização efetiva no backend. Só o autor pode editar ou excluir uma publicação. Confirme a exclusão com o usuário.

Não solicite, leia ou divulgue arquivos `.env`, credenciais, tokens, senhas ou cookies reais. Mantenha segredos fora do cliente, dos logs, dos relatórios e dos testes. Não devolva dados sensíveis no estado de formulários.

## Imagens

Aceite PNG, JPEG e WebP até 5 MB. Preveja seleção e arraste, prévia, substituição, remoção e feedback de progresso. Valide presença conforme a operação, tamanho e tipo no cliente e no servidor. Confira o conteúdo real no servidor. Extraia o `File` do `FormData` diretamente, pois `formDataToObject` só preserva strings.

O perfil atual envia `linkPhoto` por URL em `src/services/user.service.ts`. Confirme o contrato binário antes de implementar upload real. Consulte o guia local de Server Actions e `next.config.ts`. O limite padrão de 1 MB para o corpo inteiro impede enviar 5 MB pela configuração atual. Avalie metadados, infraestrutura e segurança antes de propor ajustes.

## Agentes e fluxo recomendado

O agente principal define o escopo e os critérios. Em cada tarefa, utilize os agentes e as Skills existentes que se aplicam ao trabalho. Delegue aos agentes disponíveis em `.codex/agents/` as etapas pertinentes às suas responsabilidades e aplique as orientações das Skills locais durante a execução.

1. `investigador_integracao` rastreia fluxos, serviços e dependências em leitura quando houver dúvidas de arquitetura ou contrato.
2. `especialista_ui_ux` avalia usabilidade, acessibilidade, consistência visual e responsividade antes ou depois de mudanças de interface.
3. `implementador_funcionalidades` executa mudanças autorizadas com escopo e critérios definidos e inclui os testes pertinentes.
4. `especialista_testes` planeja cenários, verifica lacunas, executa testes e investiga regressões antes da entrega. Cria ou adapta testes quando autorizado.
5. `revisor_fluxos` revisa o diff quanto a requisitos, segurança, autenticação, validações, navegação, erros e regressões.

O agente principal consolida os resultados, resolve divergências com evidências e comunica alterações, decisões e pendências.

## Skills locais

Leia o `SKILL.md` correspondente em `.agents/skills/<nome>/` conforme a tarefa. Combine as orientações quando o fluxo atravessar mais de uma área.

- `componentes-interface` para criar, adaptar e revisar componentes, layouts, navegação e estados visuais.
- `integracao-formularios-api` para integrar formulários com Zod, Server Actions e Axios e tratar falhas.
- `upload-imagens` para validar arquivos, gerenciar prévias e avaliar transporte e integração.
- `testes-funcionalidades` para planejar, criar, executar ou revisar testes e diagnosticar falhas.

## Verificação e entrega

Preserve e amplie a cobertura das funcionalidades alteradas. Siga `vitest.config.mts` e `tests/setup.ts` com Vitest, jsdom e Testing Library. Coloque `*.test.ts` e `*.test.tsx` junto ao código em `src`.

Execute os testes pertinentes com `npm run test -- <arquivo>`. Para uma verificação geral, `npm run check` encadeia lint, typecheck e testes. O build é separado e gera artefatos. Execute `npm run build` quando autorizado. Em modo de leitura, evite gravações, inclusive caches e arquivos incrementais.

Informe comandos executados, resultados, falhas e verificações pendentes. Distinga testes simulados, integração real e validação visual. Nunca declare funcionamento ou aprovação sem evidência.

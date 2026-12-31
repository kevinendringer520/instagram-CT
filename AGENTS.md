<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Projeto Piloto — Rede social da CT

O Projeto Piloto é uma rede social da CT inspirada no Instagram, desenvolvida com Next.js 16 e TypeScript. A área privada usa a API para autenticar usuários, consultar e atualizar perfis, publicar fotos e curtir publicações. Priorize a navegação entre feed, autores e perfis.

A rota pública `/demo` usa `src/mocks/social.ts` e estado em memória. As alterações desaparecem ao recarregar. Comentários, biografia e detalhes por hash pertencem à demonstração. Não use esses dados como fallback de falhas da API.

## Como conduzir a tarefa

Antes de criar qualquer tela ou funcionalidade, sempre investigue se ela já existe no projeto. Se existir, adapte a implementação atual. Só crie uma nova quando não houver uma correspondente. Preserve o que já funciona e evite alterações desnecessárias fora do escopo.

- **Investigação:** leia as instruções aplicáveis, a rota, os consumidores, as dependências e os testes. Relate evidências com arquivo e linha. Separe fatos, hipóteses e lacunas. Preserve os arquivos.
- **Planejamento:** defina escopo, critérios de aceite, partes afetadas, dependências e testes. Separe o trabalho local do que exige contrato. Não implemente durante o planejamento.
- **Implementação:** altere apenas o necessário para a tarefa autorizada. Justifique novas abstrações, dependências ou mudanças de padrão. Evite estruturas paralelas e refatorações alheias ao pedido.
- **Revisão:** examine o diff e os critérios sem editar. Priorize problemas reproduzíveis por impacto. Sem base de comparação, registre a limitação antes de atribuir regressões.

## Fluxos da rede social

1. **Acesso.** Confira `src/actions/auth.ts` e `src/services/auth.service.ts`. O cadastro envia `POST /user` e leva a `/login`. O login usa `POST /login` e leva a `DEFAULT_PRIVATE_ROUTE` (`/feed`). A raiz, o proxy e os links de navegação devem concordar com esse destino. A saída limpa a sessão local e volta ao login.
2. **Perfis.** Em `/perfil`, combine `GET /me`, `GET /users/{username}` para a foto e `GET /my-posts`. Preserve a comparação dos IDs antes de usar o avatar. A busca em `/perfil?buscar=1` usa o nome exato em `usuario`. Ao abrir um autor pelo feed, confira `autorId`. Nome e foto usam respectivamente `PATCH /my-name` e `PATCH /user`.
3. **Feed e criação.** `/feed` lista `GET /posts`. Reutilize `PostList` no feed e na grade dos perfis. Em `/feed?criar=1`, `CreatePost` envia uma foto com descrição opcional a `POST /post`. A demonstração exige legenda localmente.
4. **Autoria.** Em Meu perfil, ofereça edição da descrição e exclusão com confirmação. `changePostAction` valida o UUID, o comando e a autoria por `listMyPosts` antes de `PATCH /post/{id}` ou `DELETE /post/{id}`. A edição exige descrição não vazia. Preserve a autorização no backend e a revalidação de `/feed` e `/perfil` após sucesso.
5. **Curtidas.** Use os valores válidos de `liked` e `likesCount` quando presentes no feed. A ausência de dados não equivale a zero. `POST /posts/{id}/like` alterna o estado e retorna a confirmação. Nunca o chame para consultar o estado inicial. Bloqueie envios concorrentes e preserve a última confirmação em caso de falha.

## Arquitetura e interface

- Next.js 16 com App Router e TypeScript estrito. Em `src/app`, `(auth)` agrupa login e cadastro e `(app)` reúne a área privada. Prefira Server Components para leitura. Restrinja `"use client"` às partes interativas que exigem estado, eventos ou APIs do navegador.
- Em `src/components`, procure primeiro em `ui`, `layout` e no domínio afetado. Componha elementos existentes, tipando as props. Use Tailwind CSS 4, o tema de `src/app/globals.css` e `cn` de `src/lib/cn.ts`. Preserve a identidade da CT, a legibilidade, o foco por teclado e a adaptação a celular, tablet e desktop.
- Para leitura, a página chama serviços em `src/services`. Mantenha o Axios no servidor, centralizado em `src/lib/api.ts`. Separe DTOs e modelos de interface em `src/types` e converta os dados em `src/services/mappers.ts` quando necessário.
- Para escrita, conecte o formulário à Server Action em `src/actions`. Valide no servidor com Zod 4 em `src/schemas` antes de chamar o serviço. Reutilize `useActionState`, `FormState` e os auxiliares de `src/lib/form-state.ts` e `src/lib/errors.ts`. Preserve redirecionamentos do Next.js e revalide apenas as telas afetadas após sucesso.
- Preveja carregamento, ausência de dados, sucesso e falha. Associe erros aos campos, preserve valores seguros e evite envios duplicados.

## API, sessão e segurança

Consulte o Swagger indicado no README e confronte cada operação com `src/services`, `src/schemas` e os testes. Registre divergências de método, rota, autenticação, corpo, resposta e erros. Diferencie a integração implementada no cliente da disponibilidade da API no ambiente e de uma execução real. Não invente campos ou operações.

Configure `API_URL` apenas no servidor. `createApi` usa Axios com timeout padrão de 10 s e Bearer nas chamadas autenticadas. Sem sessão ou diante de 401, `authedRequest` redireciona para `/logout`. Preserve redirecionamentos com `unstable_rethrow`.

Mantenha o cookie HTTP-only em `src/lib/session.ts` e use `authedRequest` de `src/services/http.ts` nas chamadas protegidas. O `src/proxy.ts` faz uma verificação preliminar de expiração. Valide sessão e permissões no servidor e exija autorização efetiva no backend. Só o autor pode editar ou excluir uma publicação. Confirme a exclusão com o usuário.

Não solicite, leia ou divulgue arquivos `.env`, credenciais, tokens, senhas ou cookies reais. Mantenha segredos fora do cliente, dos logs, dos relatórios e dos testes. Não devolva dados sensíveis no estado de formulários.

## Imagens

Reutilize `ImagePicker` e `useLocalImage` em `src/components/social/image-picker.tsx` para seleção, arraste, prévia, troca, descarte e progresso de leitura. Aceite um arquivo PNG, JPEG ou WebP não vazio de até 5 MiB. Use `imageSchema` no cliente e `validatePhoto` no servidor. A validação lê `getAll("foto")`, verifica assinatura, formato, dimensões e decodificação com Sharp. `formDataToObject` só preserva strings.

Envie o arquivo original no campo multipart `foto`. Os serviços de perfil e publicação usam timeout de 30 s. Em `next.config.ts`, `bodySizeLimit: "6mb"` cobre o corpo completo da Server Action. Preserve o limite individual e confira separadamente os limites da infraestrutura e da API.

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

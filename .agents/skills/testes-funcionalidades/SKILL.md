---
name: testes-funcionalidades
description: Use ao criar, executar, adaptar ou revisar testes de funcionalidades do Projeto Piloto, incluindo componentes, formulários, validações, Server Actions, autenticação, publicações e fluxos de usuário.
---

# Testes de funcionalidades da CT

Use esta Skill principalmente com `especialista_testes`. O `implementador_funcionalidades` também pode aplicá-la ao entregar uma funcionalidade com testes. Em análises e revisões, preserve os arquivos e registre as lacunas.

## 1. Entender a funcionalidade

Leia os critérios de aceite, o fluxo atual, os testes próximos e o diff disponível. Rastreie da rota em `src/app` até os componentes, schemas Zod, Server Actions, serviços Axios e mappers envolvidos. Para cada critério, anote a condição inicial, a ação e o resultado observável no caminho principal e nas alternativas. Sinalize dúvidas de contrato sem inventar respostas da API.

## 2. Planejar os testes

Associe cada critério a um teste existente ou a uma lacuna. Priorize riscos de regressão nas telas que compartilham componentes, sessão ou serviços. Inclua sucesso, falha de rede, erro de negócio, entrada ausente ou inválida, valores no limite e logo acima, carregamento e lista vazia conforme o fluxo.

Use testes unitários para regras isoladas e integração local para verificar a colaboração entre camadas. Por exemplo, execute a action com o schema real e simule apenas as dependências externas necessárias. Confira tanto o resultado quanto efeitos indevidos, como chamar o serviço após validação inválida.

## 3. Implementar os testes

- Siga `vitest.config.mts` e `tests/setup.ts`. Use Vitest com jsdom, React Testing Library, jest-dom e user-event. Coloque `*.test.ts` ou `*.test.tsx` ao lado do código em `src`. Agrupe com `describe` e escreva cenários em português com `it`.
- Consulte `src/schemas/schemas.test.ts` e `src/services/mappers.test.ts` para regras e conversões. Em componentes, siga `src/components/ui/field.test.tsx`. Prefira consultas por papel ou rótulo, interações aguardadas e resultados visíveis. Evite atrasos fixos e dependência de classes CSS.
- Em `src/actions/auth.test.ts`, observe `vi.mock` e `vi.hoisted`. Simule somente as fronteiras necessárias e identifique cada mock. Use dados sintéticos, sem credenciais ou dados pessoais reais. Isole o estado por caso, limpe chamadas e restaure relógios, spies e substituições globais quando usados.
- Isole a API externa nos testes locais. `src/services/social.test.ts` simula o cliente. `src/actions/like.test.ts` e `src/services/upload.test.ts` usam servidores HTTP locais para conferir o transporte. Registre as camadas exercitadas e os limites da evidência.

## 4. Testar os fluxos aplicáveis

Confirme quais fluxos já existem. Trate cenários futuros como planejamento até haver implementação e requisitos suficientes.

| Fluxo | O que verificar |
| --- | --- |
| Login, cadastro e campos | E-mail inválido, confirmação divergente, mensagens por campo, omissão de senhas no estado e redirecionamento após sucesso. |
| Autenticação e sessão | Visitante, expiração, acesso permitido e logout. Consulte `src/proxy.test.ts`. |
| Feed e perfil | Autor ausente, usuário atual, busca exata, divergência de `autorId`, foto ausente, lista vazia e falhas de leitura. Confira a revalidação após alterar nome e foto. |
| Curtidas | Valores iniciais presentes, ausentes e zero. Nenhuma mutação na carga. Confira botão, duplo clique, envio concorrente, resposta de `likeAction` e última confirmação após erro. |
| Demonstração | Confira `/demo` sem sessão, navegação por hash, comentários locais e descarte do estado ao desmontar. Preserve a separação entre mocks e área privada. |
| Criação de publicação | Foto obrigatória, descrição opcional na API e legenda obrigatória na demo. Confira bloqueio de envio duplicado, preservação após falha e redirecionamento ao feed após sucesso na área privada. |
| Edição e exclusão | Autor e visitante, cancelamento, confirmação de exclusão e falha sem remoção indevida. Diferencie controles visuais de autorização real. |
| Imagens | PNG, JPEG e WebP, conteúdo inválido, 5 MiB e um byte acima, troca, remoção e descarte da prévia e transporte multipart com `foto`. Invocar a action diretamente não testa o limite HTTP. |
| Responsividade | Com navegador disponível, confira menu, foco, cortes e rolagem em larguras de celular, tablet e desktop. Registre as dimensões. O jsdom não comprova o layout visual. |

Confira também `src/components/social/post-list.test.tsx`, `src/components/social/social-app.test.tsx` e `src/lib/validate-photo.test.ts`. Consulte `integracao-formularios-api` e `upload-imagens` quando o fluxo envolver essas operações.

## 5. Executar e analisar

Execute primeiro `npm run test -- <arquivo>` com o caminho do teste. Para regressões, rode `npm run test` ou `npm run check`, que encadeia lint, typecheck e testes. Se uma etapa falhar, confira quais chegaram a rodar. Use `npm run lint` e `npm run typecheck` separadamente quando necessário. Execute `npm run build` apenas com autorização. Em modo de leitura, evite gravações e informe verificações pendentes.

Reproduza falhas isoladamente e compare com a suíte e a base disponível. Diferencie defeito de implementação, expectativa incorreta, mock incompatível e problema de configuração. Não remova, pule ou enfraqueça testes para ocultar falhas. Não altere o produto para satisfazer um teste incorreto.

Informe comando, escopo, resultados observados e pendências. Para cada falha, indique arquivo e linha, resultado esperado e obtido, impacto, causa provável e correção recomendada. Separe testes locais com mocks de integração real com o backend. Nunca invente resultados ou declare aprovação sem execução.

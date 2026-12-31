---
name: componentes-interface
description: Use ao criar, adaptar, refatorar ou revisar componentes visuais do Projeto Piloto, incluindo elementos reutilizáveis, layouts, navegação, feed, perfil, botões, formulários e estados visuais.
---

# Componentes de interface da CT

Em revisões, siga as etapas em modo de leitura. Relate problemas com arquivo, linha, impacto e sugestão. Implemente apenas o escopo autorizado.

## 1. Investigar

Parta da tarefa do usuário e da rota em `src/app`. Leia a página, os layouts, os componentes importados e seus testes. Procure usos e variantes em `src/components` antes de criar arquivos ou pastas.

Confira primeiro `ui` para elementos compartilhados, `layout` para navegação e `auth`, `profile` e `social` para padrões de domínio. Identifique quem fornece os dados, controla o estado e dispara ações. Prefira compor componentes existentes quando já atendem ao caso.

## 2. Planejar

Defina em uma frase a responsabilidade do componente. Liste props obrigatórias, opcionais e eventos. Derive valores das props quando possível. Mantenha estado local apenas para interações próprias, como abrir um menu. Se dois componentes precisam da mesma seleção, escolha um único responsável por ela.

No App Router, mantenha a renderização no servidor quando possível. Coloque `"use client"` na menor parte que precise de hooks de cliente, eventos ou APIs do navegador. Passe dados serializáveis pela fronteira e mantenha sessão, credenciais e Axios no servidor. Consulte o guia local `05-server-and-client-components.md` em `node_modules/next/dist/docs/01-app/01-getting-started/`.

## 3. Implementar

- Siga o TypeScript estrito, o alias `@/`, arquivos em kebab-case e componentes nomeados em PascalCase. Para controles nativos, veja `src/components/ui/button.tsx`, que combina `ComponentProps<"button">` com variantes tipadas por `keyof typeof`.
- Use as classes Tailwind e o tema de `src/app/globals.css`. Preserve Nunito Sans e as cores da CT. O utilitário `cn` em `src/lib/cn.ts` junta classes condicionais sem resolver conflitos. Evite variantes contraditórias.
- Separe trechos com responsabilidade própria quando renderização, interação e regras de negócio se misturarem. Mantenha validações em schemas, mutações em Server Actions e comunicação HTTP em serviços. Justifique mudanças de padrão. Só instale bibliotecas com necessidade demonstrada e autorização.

## 4. Interface e experiência

Compare espaçamento, tipografia, contraste e hierarquia com telas próximas. Confira celular, tablet e desktop, inclusive textos longos, zoom e transições em `sm`, `md` e `lg`. Use links para destinos e botões para ações. Garanta rótulos, foco visível, operação por teclado e texto alternativo adequado. Omita controles sem comportamento funcional.

- **Cabeçalho, menu e perfil.** Confira `PageHeader`, `layout/nav-items.ts`, `layout/sidebar.tsx` e `Avatar`. Teste abertura, Escape, retorno do foco e se o menu fechado sai da sequência de tabulação.
- **Formulários.** Reutilize `Field`, `Button`, `SubmitButton` e `FormMessage`. Inclua feedback de carregamento, erro e sucesso. Evite envios duplicados. Para integração, consulte `integracao-formularios-api`.
- **Feed e perfis.** Em `src/components/social/post-list.tsx`, preserve `PostList`, `PostCard` e `PostControls`. A prop `grid` organiza os perfis e `own` habilita os controles do autor. Confira autor ausente, link de perfil, confirmação de exclusão e legenda com `Caption`. Confira a ação de curtir pelo botão e pelo duplo clique na foto. O duplo clique não deve desfazer uma curtida confirmada.
- **Demonstração.** `SocialApp` usa navegação por hash e dados locais em `/demo`. Confira a barra lateral nas rotas em que aparece e a grade com informações acessíveis por foco ou hover. Não transfira comentários ou contagens simuladas para o feed privado.
- **Prévia de imagem.** Reutilize `ImagePicker` e `useLocalImage`. Confira arraste, foco, troca, descarte, erro e progresso do `FileReader`. Preserve a proporção da publicação e a prévia circular do perfil. Consulte `upload-imagens` para validação e transporte.

## 5. Verificar

Revise todos os consumidores afetados, inclusive variantes claras e escuras. Confira a separação entre servidor e cliente. Teste comportamento por papel ou rótulo com Vitest e Testing Library em `*.test.tsx` junto ao componente. Use dados sintéticos e cubra estados e interações relevantes.

Em implementação, execute `npm run test -- <arquivo>` com o caminho do teste e `npm run check` para lint, TypeScript e suíte completa. Em revisão, evite comandos que gravem arquivos. Informe resultados executados, telas e dimensões observadas e verificações pendentes. Diferencie inspeção do código de validação visual.

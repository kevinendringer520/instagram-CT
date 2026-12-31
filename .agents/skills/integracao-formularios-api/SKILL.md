---
name: integracao-formularios-api
description: Use ao criar, adaptar ou corrigir formulários do Projeto Piloto que enviam dados à API com Server Actions, validação Zod e serviços Axios, incluindo erros por campo, sessão e feedback de envio. Dispense em ajustes exclusivamente visuais.
---

# Integrar formulários à API do Projeto Piloto

## 1. Rastreie o fluxo e confirme o contrato

Parta da rota em `src/app`. Localize o componente, a action, o schema e o serviço do mesmo domínio. Siga o AGENTS.md aplicável. Para formulários, consulte também `node_modules/next/dist/docs/01-app/02-guides/forms.md`.

Confirme método, endpoint, autenticação, campos obrigatórios e opcionais, formato do corpo, resposta e erros com o contrato disponível. Diferencie o que o frontend presume do que o backend confirma. Se faltar uma definição essencial, indique a lacuna e avance apenas nas partes independentes. Reutilize os módulos existentes.

## 2. Alinhe os campos com o schema

Em `src/schemas/`, use `z.object` e exporte o tipo de entrada com `z.infer<typeof schema>`. Alinhe o atributo `name`, as chaves do schema e o tipo de campos de `FormState`. Escreva mensagens em português e aplique normalização só quando compatível com o campo.

- Em `src/schemas/post.ts`, `editDescription` exige texto não vazio após `trim`. Na criação a descrição é opcional. Para arquivos, siga a skill `upload-imagens` e a validação de `src/lib/validate-photo.ts`.
- Em `auth.ts`, o cadastro compara as senhas com `.refine` e aponta o erro para `path: ["confirmarSenha"]`. Essa confirmação serve à validação local e fica fora do corpo de `POST /user`.

## 3. Valide na Server Action

Em `src/actions/`, siga a assinatura assíncrona com `"use server"`, estado anterior, `FormData` e retorno `Promise<FormState<Campo>>`. Reutilize `src/lib/form-state.ts`. Exemplo do início de `registerAction` em `src/actions/auth.ts`:

```ts
const values = formDataToObject(formData);
const parsed = registerSchema.safeParse(values);
if (!parsed.success) {
  return validationErrorState(parsed.error, { nome: values.nome, email: values.email });
}
```

O conversor só guarda strings e mantém o último valor de cada chave. Para arquivos ou campos repetidos, trate a extração explicitamente conforme o contrato. O helper de validação agrupa mensagens pelo primeiro segmento de cada caminho e copia os valores salvo as omissões indicadas. Limite o estado devolvido aos campos seguros também nas falhas da API. Só chame o serviço com dados validados de `parsed.data`.

## 4. Faça a requisição no servidor

Mantenha Axios em `src/services/*.service.ts` com `server-only`. Reutilize `createApi` de `src/lib/api.ts`, que centraliza a URL base e o timeout de 10 segundos. Monte o DTO apenas com os campos aceitos. Consulte `src/services/mappers.ts` se a resposta exigir conversão.

Contratos usados pelo cliente em `auth.service.ts`, `user.service.ts` e `post.service.ts` (caminhos relativos a `API_URL`):

| Operação | Requisição | Sucesso esperado |
| --- | --- | --- |
| Login | `POST /login` com `email`, `password` (de `senha`) | 200 com `access_token` aceito pela verificação de expiração |
| Cadastro | `POST /user` com `username` (de `nome`), `email`, `password` | 201 |
| Conta e perfil | `GET /me` ou `GET /users/{username}` com nome codificado na URL | 200 com `id`, `username`. O perfil inclui `fotoDePerfilUrl` anulável e `posts` |
| Nome de usuário | `PATCH /my-name` com `userName` (de `nome`) | 204 |
| Foto de perfil | `PATCH /user` com `foto` multipart | 204 |
| Feed e publicações próprias | `GET /posts` e `GET /my-posts` | 200 com `posts`, validados pelos schemas correspondentes |
| Publicação | `POST /post` multipart com `foto` e `descricao` se preenchida | 201 com `id` UUID |
| Edição e exclusão | `PATCH /post/{id}` com `descricao` ou `DELETE /post/{id}` | 204 na edição e 200 na exclusão |
| Curtida | `POST /posts/{id}/like` sem corpo | 200 com `liked` booleano e `likesCount` inteiro não negativo |

Login e cadastro usam `createApi()`. A action de login chama `setToken`. As demais operações usam `authedRequest` de `src/services/http.ts`, que envia Bearer e redireciona para `/logout` sem sessão ou em 401. Confira autoria com `listMyPosts` antes de editar ou excluir. Os uploads usam `PHOTO_UPLOAD_TIMEOUT_MS` de 30 s.

Nunca envie credenciais de sessão ao componente nem registre senhas, cookies, cabeçalhos, configurações privadas ou erros Axios completos.

## 5. Traduza falhas e conclua a operação

No início do `catch` da action, use `unstable_rethrow(error)` para preservar redirecionamentos do Next. Consulte `getApiErrorStatus` de `src/lib/errors.ts`. Retorne `status: "error"`, mensagem e, quando houver associação comprovada, `fieldErrors` com listas de mensagens. O cadastro trata 409 como conflito geral. A consulta de perfil trata 404 como usuário não encontrado. Consulte `getPhotoUploadError` para falhas de transporte e formato. Preserve o tratamento específico de cada operação.

Para outras falhas, `getApiErrorMessage(error, fallback)` distingue ausência de resposta, mensagem textual do backend e fallback. Use mensagens específicas e seguras se a resposta puder conter detalhes internos.

Após sucesso, escolha o comportamento da tela:

- `src/actions/posts.ts` revalida `/feed` e `/perfil` após publicar, editar ou excluir. Publicar redireciona ao feed. A curtida atualiza o card pelo resultado de `likeAction` sem repetir a operação.
- `src/actions/profile.ts` revalida `/perfil` e `/feed` após atualizar nome ou foto.
- `src/actions/auth.ts` redireciona após login ou cadastro. Mantenha o `redirect` de sucesso fora do bloco de tratamento de erros.

## 6. Conecte a interface e verifique

Siga `UpdateNameForm` em `src/components/profile/profile-forms.tsx`. No Client Component, obtenha `[state, formAction]` com `useActionState(updateNameAction, initialFormState)`. Use `<form action={formAction} noValidate>`. Reutilize os componentes de `src/components/ui/`:

- `Field` recebe, por exemplo, `defaultValue={state.values?.nome}` e `errors={state.fieldErrors?.nome}`. Nunca repopule senhas.
- `FormMessage` apresenta o resultado. O estado inicial é `idle`. Na troca de foto, limpe a seleção apenas após sucesso.
- Dentro do formulário, `SubmitButton` usa `useFormStatus`, desabilita o envio e mostra spinner e `pendingLabel` durante a operação.

Use `src/schemas/schemas.test.ts` e `src/actions/auth.test.ts` como referências. Com mocks e dados sintéticos, verifique entrada inválida sem chamada HTTP, corpo enviado, erro por campo, falha de rede, sessão ausente quando aplicável e sucesso. Confira na interface o bloqueio durante o envio, a preservação de valores seguros e a limpeza ou navegação esperada. Evite mutações reais.

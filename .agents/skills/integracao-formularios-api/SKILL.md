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

- Em `email.ts`, `sendEmailSchema` valida o destinatário com `z.email` e o título com `trim`, mínimo de um caractere e máximo de 120. Esses limites pertencem ao envio de e-mail.
- Em `auth.ts`, o cadastro compara as senhas com `.refine` e aponta o erro para `path: ["confirmarSenha"]`. Essa confirmação serve à validação local e fica fora do corpo de `POST /user`.

## 3. Valide na Server Action

Em `src/actions/`, siga a assinatura assíncrona com `"use server"`, estado anterior, `FormData` e retorno `Promise<FormState<Campo>>`. Reutilize `src/lib/form-state.ts`. Exemplo do início de `registerAction` em `src/actions/auth.ts`:

```ts
const values = formDataToObject(formData);
const parsed = registerSchema.safeParse(values);
if (!parsed.success) {
  return validationErrorState(parsed.error, values, ["senha", "confirmarSenha"]);
}
```

O conversor só guarda strings e mantém o último valor de cada chave. Para arquivos ou campos repetidos, trate a extração explicitamente conforme o contrato. O helper de validação agrupa mensagens pelo primeiro segmento de cada caminho e copia os valores salvo as omissões indicadas. Limite o estado devolvido aos campos seguros também nas falhas da API. Só chame o serviço com dados validados de `parsed.data`.

## 4. Faça a requisição no servidor

Mantenha Axios em `src/services/*.service.ts` com `server-only`. Reutilize `createApi` de `src/lib/api.ts`, que centraliza a URL base e o timeout de 10 segundos. Monte o DTO apenas com os campos aceitos. Consulte `src/services/mappers.ts` se a resposta exigir conversão.

- **Público** — siga `auth.service.ts` com `createApi()`. No login, a action guarda a credencial com `setToken` de `src/lib/session.ts`.
- **Protegido** — confira no servidor a autorização para a operação. Siga `email.service.ts` com `await authedRequest((api) => api.post("/email", input))`. Em `src/services/http.ts`, o helper obtém a sessão, cria o cliente autenticado e redireciona para `/logout` na ausência de sessão ou, por padrão, em 401. Reserve `redirectOnUnauthorized: false` para operações com 401 de negócio confirmado.

Nunca envie credenciais de sessão ao componente nem registre senhas, cookies, cabeçalhos, configurações privadas ou erros Axios completos.

## 5. Traduza falhas e conclua a operação

No início do `catch` da action, use `unstable_rethrow(error)` para preservar redirecionamentos do Next. Consulte `getApiErrorStatus` de `src/lib/errors.ts`. Retorne `status: "error"`, mensagem e, quando houver associação comprovada, `fieldErrors` com listas de mensagens. No cadastro, 409 aponta para `email`. No envio de e-mail, 404 aponta para `emailDeDestinatario`. Não generalize esses códigos.

Para outras falhas, `getApiErrorMessage(error, fallback)` distingue ausência de resposta, mensagem textual do backend e fallback. Use mensagens específicas e seguras se a resposta puder conter detalhes internos.

Após sucesso, escolha o comportamento da tela:

- `src/actions/emails.ts` revalida `/enviados` e `/entrada` e devolve `status: "success"`, mensagem e `resetKey: Date.now()` para limpar o formulário.
- `src/actions/profile.ts` revalida o layout após alterações de perfil. Invalide só o conteúdo afetado.
- `src/actions/auth.ts` redireciona após login ou cadastro. Mantenha o `redirect` de sucesso fora do bloco de tratamento de erros.

## 6. Conecte a interface e verifique

Siga `src/components/emails/send-email-form.tsx`. No Client Component, obtenha `[state, formAction]` com `useActionState(sendEmailAction, initialFormState)`. Use `<form action={formAction} noValidate>`. Reutilize os componentes de `src/components/ui/`:

- `Field` recebe, por exemplo, `defaultValue={state.values?.title}` e `errors={state.fieldErrors?.title}`. Nunca repopule senhas.
- `FormMessage` apresenta o resultado. O estado inicial é `idle`. Use `key={state.resetKey ?? "form"}` no formulário quando o sucesso exigir limpeza.
- Dentro do formulário, `SubmitButton` usa `useFormStatus`, desabilita o envio e mostra spinner e `pendingLabel` durante a operação.

Use `src/schemas/schemas.test.ts` e `src/actions/auth.test.ts` como referências. Com mocks e dados sintéticos, verifique entrada inválida sem chamada HTTP, corpo enviado, erro por campo, falha de rede, sessão ausente quando aplicável e sucesso. Confira na interface o bloqueio durante o envio, a preservação de valores seguros e a limpeza ou navegação esperada. Evite mutações reais.

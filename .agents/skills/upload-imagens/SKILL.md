---
name: upload-imagens
description: Use para planejar, implementar, corrigir ou testar upload de imagens de publicações e fotos de perfil no Projeto Piloto, incluindo seleção, arraste, prévia, validação de File, transporte por Server Actions e integração Axios. Para edição exclusiva de links de imagem, siga o fluxo de formulários de texto.
---

# Upload de imagens no Projeto Piloto

## 1. Confirme o contrato antes de escolher o transporte

Consulte o AGENTS.md aplicável e rastreie a tela até o serviço. Verifique se o cenário abaixo ainda vale.

- **Requisito do README.md** — seleção e arraste, PNG, JPEG ou WebP, até 5 MB, prévia e feedback de progresso.
- **Comportamento observado no frontend** — em `src/components/profile/profile-forms.tsx`, o perfil recebe uma URL. Em `src/schemas/profile.ts`, `updatePhotoSchema` exige HTTP(S). Em `src/actions/profile.ts`, `updatePhotoAction` chama `src/services/user.service.ts`, que envia `PATCH /my-image` com o objeto `{ linkPhoto }`. O DTO de `GET /me` em `src/types/user.ts` prevê `fotoDePerfil: string | null`, convertido em `avatarUrl` por `src/services/mappers.ts`.
- **Pendente de confirmação pelo backend** — não foi localizado contrato de arquivo para perfil ou publicação. O fluxo de URL não comprova suporte a multipart. Confirme por operação o método, caminho, autenticação, autorização, codificação, nomes e cardinalidade dos campos, obrigatoriedade, limite exato em bytes, resposta e erros. Verifique se o arquivo vai junto com os dados ou se há uma etapa prévia que retorna URL ou identificador. Confirme o comportamento de substituição, remoção e falha parcial.

Sem essas definições, documente as lacunas e limite o trabalho às partes independentes e aos mocks. Não invente rotas, campos, serviços de hospedagem ou conversões para base64. Uma URL de prévia local nunca é um link persistente.

## 2. Verifique o limite antes da Server Action

Leia os guias locais em `node_modules/next/dist/docs/01-app/`, especialmente `02-guides/forms.md` e `03-api-reference/05-config/01-next-config-js/serverActions.md`. No Next.js 16.4.6 investigado, `next.config.ts` não redefine o padrão de **1 MB por corpo de requisição**. Uma imagem de 5 MB pode ser rejeitada antes da execução da action. O Zod da action não captura essa rejeição.

Em uma implementação autorizada, avalie `experimental.serverActions.bodySizeLimit` em `next.config.ts`. Calcule o menor teto que comporte a soma dos arquivos permitidos, textos, metadados e delimitadores multipart. Para uma única imagem e textos limitados, `'6mb'` é um candidato a testar, não uma configuração existente. Mantenha o limite individual de 5 MB. Verifique também proxy, hospedagem, API, memória, concorrência e risco de abuso, pois o ajuste afeta outras actions. Teste a rejeição no transporte e apresente falha recuperável na tela. Não desative limites nem altere a arquitetura para contorná-los.

## 3. Valide a seleção e o conteúdo

No Client Component, use um input de arquivo com `accept="image/png,image/jpeg,image/webp"` e seleção acessível por teclado. Encaminhe tanto `input.files` quanto `dataTransfer.files` à mesma rotina. Confira quantidade, presença e tamanho antes de criar a prévia. Rejeite arquivos extras se o fluxo admitir apenas um.

Em `src/schemas/`, compartilhe entre cliente e servidor um schema sem dependências de servidor. Exemplo de validação de metadados com Zod 4, em que `limiteEmBytes` representa os 5 MB acordados:

```ts
z.file({ error: "Selecione uma imagem." })
  .min(1, { error: "O arquivo está vazio." })
  .max(limiteEmBytes, { error: "A imagem deve ter no máximo 5 MB." })
  .mime(["image/png", "image/jpeg", "image/webp"], {
    error: "Escolha uma imagem PNG, JPEG ou WebP.",
  })
```

Confirme se o contrato usa 5.000.000 ou 5.242.880 bytes. Use a mesma constante nos dois lados. Trate entrada ausente ou o marcador vazio do navegador conforme a obrigatoriedade. Diferencie manter a foto atual, retirar a seleção e excluir uma foto persistida.

Execute `safeParse` na seleção e novamente no servidor. Extensão, `accept` e `File.type` são insuficientes. Após limitar o tamanho, confira no servidor a assinatura dos bytes e valide a decodificação com ferramenta confiável e compatível com o runtime. Restrinja dimensões e quantidade de pixels antes da decodificação completa. Rejeite arquivos disfarçados, corrompidos ou incompatíveis com o tipo declarado. Use “A imagem é inválida ou está corrompida.” Não confie no nome original como caminho de armazenamento.

## 4. Sincronize prévia e arquivo enviado

Mantenha o `File` válido como fonte da prévia e do envio. Em um efeito dependente do arquivo, crie `const url = URL.createObjectURL(arquivo)`, use a URL na imagem e retorne `() => URL.revokeObjectURL(url)`. Limpe a prévia quando não houver arquivo. O descarte do efeito deve liberar a URL anterior na substituição, remoção, limpeza após sucesso e desmontagem.

Ofereça controles `type="button"` para trocar ou remover. Ao remover, limpe o estado e o valor do input para permitir nova seleção do mesmo arquivo. Em troca inválida, mantenha prévia e envio coerentes e mostre o erro. Nunca envie silenciosamente um arquivo anterior após uma troca rejeitada.

## 5. Preserve o File até o serviço

1. Siga `useActionState`, `initialFormState` e `<form action={formAction}>` como em `src/components/emails/send-email-form.tsx`. Um input nomeado participa do FormData nativo. Se o arquivo vier do arraste ou do estado React, sincronize-o com o envio. Em uma action intermediária do formulário no cliente, use `formData.set(chaveDoFormulario, arquivo)` para um único arquivo e encaminhe o FormData à Server Action. Remova entradas obsoletas com `delete`. Evite duplicar o arquivo já incluído pelo input.
2. Em `src/actions/`, use `"use server"`, receba estado anterior e FormData, confira autorização e extraia o arquivo com `formData.get(chaveDoFormulario)`. Use `getAll` para conferir cardinalidade. Rejeite strings no lugar de File. Leia textos pelas chaves esperadas. **Não passe arquivos por `formDataToObject`** de `src/lib/form-state.ts`, que mantém apenas strings. Valide textos e arquivo antes de chamar o serviço.
3. No serviço `server-only` de `src/services/`, receba o File validado. Para operações protegidas use `authedRequest` de `src/services/http.ts`, que obtém a sessão e usa o Axios de `src/lib/api.ts`. Confira a permissão sobre o recurso no servidor. Preserve o redirecionamento padrão para `/logout` sem sessão ou em 401. Nunca devolva credenciais, cookies, cabeçalhos ou erros Axios completos ao cliente.
4. **Somente se multipart estiver confirmado**, construa um novo `FormData` no serviço. Use `corpo.append(chaveConfirmadaPelaApi, arquivo)` e adicione apenas os textos previstos. Passe o corpo à instância Axios com método e rota confirmados. Deixe o adaptador gerar Content-Type e boundary. Não encaminhe o FormData inteiro da action nem serialize o File como JSON. Para outro formato confirmado, siga o contrato específico. Verifique o timeout atual de 10 segundos em condições realistas.
5. No `catch`, chame `unstable_rethrow(error)` antes de tratar falhas. Use `getApiErrorStatus` e `getApiErrorMessage` de `src/lib/errors.ts` quando a mensagem for segura. Diferencie falha de rede, tempo esgotado, corpo grande demais e formato recusado. Associe erros ao campo apenas quando houver evidência. Se o resultado for incerto, evite repetir automaticamente uma publicação.

## 6. Mostre o resultado sem perder o formulário

Use `FormState` com `fieldErrors`, `message` e `values` apenas para textos seguros. Passe só esses textos a `validationErrorState`. Exiba erros próximos ao input e o resumo em `FormMessage`. Preserve os textos com estado controlado ou valores restaurados. Não devolva File no estado da action nem tente preencher o input por caminho. Se perder a seleção, peça nova escolha.

Use `SubmitButton` dentro do formulário com `pendingLabel` e `useFormStatus`. Bloqueie novo envio e alterações conflitantes enquanto estiver pendente. Mostre progresso indeterminado quando não houver medição real. O progresso do Axios no servidor cobre apenas o trecho até a API e não chega automaticamente ao navegador. Após confirmação, informe sucesso, limpe a seleção temporária e revalide apenas as telas afetadas. Use `resetKey` se o formulário inteiro precisar ser limpo.

## 7. Teste sem uploads reais

Use Vitest e Testing Library. Consulte `src/schemas/schemas.test.ts` e `src/actions/auth.test.ts` para os padrões locais. Simule sessão, serviço, Axios, navegação e URLs de objeto. Use imagens sintéticas decodificáveis para testes de conteúdo.

| Cenário | Verificação |
| --- | --- |
| PNG, JPEG e WebP válidos | Aceitar seleção e arraste. Preservar bytes e textos até o serviço. |
| Exatamente 5 MB e um byte acima | Aceitar o limite acordado e rejeitar o excesso no cliente e no servidor, sem chamar a API. |
| Formato proibido, MIME falsificado, arquivo vazio ou corrompido | Exibir erro em português e impedir o envio ao backend mesmo sem validação do navegador. |
| Ausência obrigatória ou opcional | Exigir seleção quando necessária e preservar a foto existente quando aplicável. |
| Rede indisponível, timeout ou rejeição da API | Mostrar falha, manter textos e reabilitar envio sem repetir a operação. |
| Sessão ausente | Verificar redirecionamento sem requisição protegida. |
| Sucesso e clique duplo | Conferir uma chamada, corpo conforme contrato, botão pendente, feedback e atualização da tela. |
| Troca, remoção e desmontagem | Conferir revogação das URLs, nova seleção do mesmo arquivo e ausência de arquivo obsoleto no FormData. |
| Transporte local com backend simulado | Verificar corpo completo perto do limite e rejeição acima dele. Invocar a action diretamente não testa o teto HTTP do Next.js. |

## Referências

Consulte a [configuração de Server Actions](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions), a [validação de File no Zod](https://zod.dev/api#files), o [multipart no Axios](https://axios-http.com/docs/multipart) e as [orientações da OWASP sobre upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) conforme a dúvida.

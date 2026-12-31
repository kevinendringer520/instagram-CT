---
name: upload-imagens
description: Use para planejar, implementar, corrigir ou testar upload de imagens de publicações e fotos de perfil no Projeto Piloto, incluindo seleção, arraste, prévia, validação de File, transporte por Server Actions e integração Axios. Para edição exclusiva de links de imagem, siga o fluxo de formulários de texto.
---

# Upload de imagens no Projeto Piloto

## 1. Confira o contrato por operação

Os serviços privados usam `authedRequest` e multipart com um arquivo original em `foto`.

- **Perfil.** `UpdatePhotoForm` em `src/components/profile/profile-forms.tsx` chama `updatePhotoAction`. Em `src/services/user.service.ts`, `updatePhoto` envia `PATCH /user` e espera 204. Para exibir a foto, `toUser` converte `fotoDePerfilUrl` do perfil em `avatarUrl`.
- **Publicação.** `CreatePost` em `src/components/social/social-forms.tsx` chama `publishAction`. Em `src/services/post.service.ts`, `createPost` envia `POST /post`, adiciona `descricao` quando preenchida e espera 201 com `id` UUID. A edição altera somente a descrição.
- **Demonstração.** Em `/demo`, a prévia fica na memória do navegador. A criação local exige legenda. Não envie a URL de dados à API.

## 2. Diferencie os limites do arquivo e da requisição

Consulte `next.config.ts` e os guias em `node_modules/next/dist/docs/01-app/`, especialmente `02-guides/forms.md` e `03-api-reference/05-config/01-next-config-js/serverActions.md`. A configuração `experimental.serverActions.bodySizeLimit` é `"6mb"` para todo o corpo, incluindo textos e delimitadores. Uma rejeição anterior à action não passa pelo Zod. Verifique separadamente os limites da API e da infraestrutura.

## 3. Valide a seleção e o conteúdo

Reutilize `ImagePicker`, `useLocalImage` e `src/schemas/image.ts`. Seleção e arraste passam pela mesma validação. `imageSchema` exige um `File` de 1 a 5.242.880 bytes (5 MiB) em PNG, JPEG ou WebP.

No servidor, `src/lib/validate-photo.ts` usa `getAll("foto")` e exige exatamente um arquivo. Além do schema, verifica assinatura, formato detectado, dimensões e leitura dos pixels com Sharp. Preserve os limites defensivos de 25 milhões de pixels e 16.384 pixels por lado. O arquivo validado é enviado sem recodificação.

## 4. Sincronize prévia e arquivo enviado

O hook mantém o `File` e usa `FileReader.readAsDataURL` e `Image.decode()` para a prévia. Aborte a leitura anterior na troca, no descarte e na desmontagem. Ignore resultados antigos. A porcentagem mede a leitura local. Preserve o foco, o destaque ao arrastar e mensagens de erro acessíveis.

Uma troca inválida mantém a seleção anterior bloqueada até a correção ou o descarte explícito. Remover a seleção local não exclui uma foto persistida. Confira a nova seleção do mesmo arquivo.

## 5. Preserve o File até o serviço

1. Nos formulários privados, use `useActionState` e `data.set("foto", image.file)` com a seleção válida. `formDataToObject` só preserva strings.
2. Em `src/actions/profile.ts` e `src/actions/posts.ts`, confira a sessão e use `validatePhoto` antes de chamar o serviço. Trate a mensagem de validação e mantenha o arquivo fora de `FormState`.
3. No serviço, monte outro `FormData` só com os campos da operação. Deixe o Axios gerar o cabeçalho multipart e o delimitador. Use `PHOTO_UPLOAD_TIMEOUT_MS` (30 s) de `src/services/http.ts`.
4. Preserve redirecionamentos com `unstable_rethrow`. Consulte `getPhotoUploadError` para timeout, ausência de resposta, 415 e falhas 5xx. Confira também o tratamento de 413 em cada action.

## 6. Mostre o resultado sem perder o formulário

Use `FormMessage`, `SubmitButton` e o estado pendente para bloquear reenvios. Preserve valores seguros em caso de falha. Quando o resultado for incerto, oriente a conferir o perfil antes de reenviar. Após sucesso, as actions revalidam `/perfil` e `/feed`. O formulário de foto limpa a seleção e a publicação redireciona ao feed.

## 7. Teste sem uploads reais

Use Vitest e Testing Library. Consulte `src/schemas/schemas.test.ts` e `src/actions/auth.test.ts` para os padrões locais. Simule sessão, serviço, Axios, navegação e URLs de objeto. Use imagens sintéticas decodificáveis para testes de conteúdo.

| Cenário | Verificação |
| --- | --- |
| PNG, JPEG e WebP válidos | Aceitar seleção e arraste. Preservar bytes e textos até o serviço. |
| Exatamente 5 MiB e um byte acima | Aceitar o limite acordado e rejeitar o excesso no cliente e no servidor, sem chamar a API. |
| Formato proibido, MIME falsificado, arquivo vazio ou corrompido | Exibir erro em português e impedir o envio ao backend mesmo sem validação do navegador. |
| Arquivo ausente ou repetido | Exigir exatamente uma foto para publicar ou atualizar a foto de perfil. |
| Rede indisponível, timeout ou rejeição da API | Mostrar falha, manter textos e reabilitar envio sem repetir a operação. |
| Sessão ausente | Verificar redirecionamento sem requisição protegida. |
| Sucesso e clique duplo | Conferir uma chamada, corpo conforme contrato, botão pendente, feedback e atualização da tela. |
| Troca, remoção e desmontagem | Conferir interrupção da leitura, nova seleção do mesmo arquivo e ausência de arquivo obsoleto no FormData. |
| Transporte local com backend simulado | Em `src/services/upload.test.ts`, confira o multipart com arquivo de 5 MiB e a rejeição do excesso antes do envio. Esse teste não mede o teto HTTP do Next.js. |

## Referências

Consulte a [configuração de Server Actions](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions), a [validação de File no Zod](https://zod.dev/api#files), o [multipart no Axios](https://axios-http.com/docs/multipart) e as [orientações da OWASP sobre upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) conforme a dúvida.

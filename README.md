# Projeto Piloto · CT Junior

Use `npm run dev` e abra `/demo` para explorar a comunidade sem conta. A demonstração é isolada e acessível por URL direta. Não use credenciais reais em testes.

## O que funciona localmente

| Destino | Comportamento |
| --- | --- |
| `/login` e `/cadastro` | Validação Zod na Server Action do Next.js. O acesso real depende da API. Recuperação indisponível. |
| `/demo` | Feed ilustrado, curtidas, comentários e detalhes em `#post/1`. |
| `/demo#buscar` | Busca por nome ou usuário. |
| `/demo#perfil/eu` e `/demo#editar` | Grade, contagem, biografia, nome de exibição, usuário e foto do perfil demonstrativo. |
| `/demo#criar` | Imagem e legenda obrigatórias nesta demonstração. Selecione ou arraste uma imagem, confira a prévia e publique localmente. |
| `/feed` e `/perfil` | Área privada com publicações, criação, curtidas, edição e exclusão próprias, consulta por username e alteração do usuário e da foto. |

O proxy libera apenas o caminho exato `/demo` para a demonstração. As telas internas usam fragmentos para preservar o estado React e a navegação pelo histórico. Os dados de `src/mocks/social.ts` e as ilustrações de `public/mocks/` são fictícios. Não há sessão demonstrativa. As alterações ficam em memória e se perdem ao recarregar ou desmontar a tela. Não existem uploads na prévia. Arquivos são lidos no navegador, validados por tipo, tamanho e decodificação e representados por URLs de dados temporárias para continuar visíveis após fechar o formulário.

## Migração e contratos pendentes

O destino privado é `/feed`. As rotas e operações de correio foram retiradas porque não fazem parte do contrato publicado.

Configure `API_URL` somente no servidor com a raiz https://pp-instagram-ct-junior.onrender.com e consulte o [Swagger](https://pp-instagram-ct-junior.onrender.com/docs). As telas privadas usam os serviços Axios sem recorrer aos mocks em caso de falha.

- Cadastro envia `username`, `email` e `password`. O frontend limita o usuário a 15 caracteres. A senha de cadastro exige seis caracteres e um caractere fora de A–Z, a–z e 0–9. Login exige e-mail e senha e depende de `access_token` com expiração JWT. Logout limpa o cookie local.
- O Feed compara o `userId` de cada publicação com o ID de `GET /me` e dos perfis públicos consultados via `GET /users/{username}`. Os perfis visitados ficam em memória até recarregar ou sair da área privada. Para identificar os demais autores, falta uma consulta por ID ou a inclusão dos dados de autoria em `GET /posts`.
- A contagem de curtidas aparece após a interação. Estado inicial de curtidas, recuperação, renovação de sessão, comentários, biografia e busca parcial aguardam contrato.
- Foto de perfil e publicação usam o campo multipart `foto`. A descrição é opcional na criação real. O frontend limita PNG, JPEG e WebP a 5 MiB. O Next aceita 6 MB para acomodar o corpo completo da Server Action e verifica o conteúdo com Sharp. Confirmar o limite da API e da infraestrutura.

## Verificação

`npm run check` executa lint, TypeScript e Vitest. Para os testes sociais use `npm run test -- src/components/social`. Os testes simulam funções externas e a decodificação de imagens no jsdom. Eles não validam persistência nem autenticação real.

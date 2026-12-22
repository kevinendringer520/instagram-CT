# Projeto Piloto · CT Junior

Use `npm run dev` e abra `/demo` para explorar a comunidade sem conta. O Login também oferece o link **Explorar demonstração sem login**. Não use credenciais reais em testes.

## O que funciona localmente

| Destino | Comportamento |
| --- | --- |
| `/login` e `/cadastro` | Validação Zod na Server Action do Next.js. O acesso real depende da API. Recuperação indisponível. |
| `/demo` | Feed ilustrado, curtidas, comentários e detalhes em `#post/1`. |
| `/demo#buscar` | Busca por nome ou usuário. |
| `/demo#perfil/eu` e `/demo#editar` | Grade, contagem, biografia, nome de exibição, usuário e foto do perfil demonstrativo. |
| `/demo#criar` | Imagem e legenda obrigatórias nesta demonstração. Selecione ou arraste uma imagem, confira a prévia e publique localmente. |
| `/feed` e `/perfil` | Área privada. O layout existente consulta o usuário da sessão. Enquanto faltar o contrato social, o feed informa a indisponibilidade e oferece a prévia separada. O perfil privado conserva os formulários de nome e URL da foto. |

O proxy libera apenas o caminho exato `/demo` para a demonstração. As telas internas usam fragmentos para preservar o estado React e a navegação pelo histórico. Os dados de `src/mocks/social.ts` e as ilustrações de `public/mocks/` são fictícios. Não há sessão demonstrativa. As alterações ficam em memória e se perdem ao recarregar ou desmontar a tela. Não existem uploads na prévia. Arquivos são lidos no navegador, validados por tipo, tamanho e decodificação e representados por URLs de dados temporárias para continuar visíveis após fechar o formulário.

## Migração e contratos pendentes

O destino privado mudou de `/entrada` para `/feed`. As rotas privadas de correio `/entrada`, `/enviados`, `/enviar` e `/email/[id]` foram retiradas do menu principal e mantidas com serviços, regras, revalidações e testes próprios. A caixa de entrada e o envio de mensagens ainda não têm equivalentes sociais integrados. A leitura e exclusão de e-mail não definem permissões de publicação.

Antes de integrar, confirmar com a equipe da API

- Autenticação e cadastro. Confirmar identificador, política de senha, limite de nome, recuperação, erros, formato e duração da sessão e logout. Os dois formulários usam mínimo de quatro caracteres e o cadastro limita o nome a quinze. São regras do frontend. As chamadas antigas não comprovam compatibilidade.
- Perfil e busca. Definir identificadores, nome público, usuário, biografia, foto, visibilidade, edição e paginação. A alteração privada atual envia uma URL. Ela não comprova suporte a arquivos.
- Feed e publicações. Confirmar operações, autoria, permissões no servidor, ordem, paginação, obrigatoriedade da legenda, datas, curtidas e comentários. Confirmar se seguidores e seguindo fazem parte do produto.
- Imagens. Confirmar transporte, obrigatoriedade, substituição, remoção e limite em bytes. A prévia usa PNG, JPEG e WebP até 5 × 1024 × 1024 bytes. O limite padrão de 1 MB do corpo das Server Actions precisa ser avaliado antes do envio real. Validar conteúdo e dimensões novamente no servidor.
- Para cada operação, obter método, caminho, autenticação, corpo, resposta e erros. Separar DTOs dos modelos de interface de `src/types/social.ts`. Integrar via serviços do servidor e mappers, sem usar mocks como fallback de erros reais.

## Verificação

`npm run check` executa lint, TypeScript e Vitest. Para os testes sociais use `npm run test -- src/components/social`. Os testes simulam funções externas e a decodificação de imagens no jsdom. Eles não validam persistência nem autenticação real.

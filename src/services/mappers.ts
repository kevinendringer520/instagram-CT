import type { User, UserDTO } from "@/types/user";

/**
 * Mappers isolam o contrato da API (nomes em português, snake_case...) do
 * restante da aplicação. Se o backend mudar, só este arquivo muda.
 */
export function toUser(dto: UserDTO): User {
  return {
    id: dto.id,
    name: dto.username,
    posts: dto.posts,
    avatarUrl: dto.fotoDePerfilUrl,
  };
}

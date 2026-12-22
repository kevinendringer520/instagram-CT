import "server-only";
import { createApi } from "@/lib/api";
import { isTokenExpired } from "@/lib/jwt";
import type { LoginInput, RegisterInput } from "@/schemas/auth";

export async function login({ email, senha }: LoginInput): Promise<string> {
  const { data, status } = await createApi().post<{ access_token?: unknown }>("/login", {
    email, password: senha,
  });
  const token = data?.access_token;
  if (status !== 200 || typeof token !== "string" || isTokenExpired(token)) {
    throw new Error("Resposta de autenticação inválida.");
  }
  return token;
}

/** POST /user → 201 */
export async function register({ nome, email, senha }: RegisterInput): Promise<void> {
  const { status } = await createApi().post<void>("/user", { username: nome, email, password: senha });
  if (status !== 201) throw new Error("Não foi possível confirmar o cadastro.");
}

import "server-only";
import { cookies } from "next/headers";
import { getTokenExpiration, isTokenExpired } from "./jwt";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "./session-config";

/** Lê o JWT salvo no cookie httpOnly. */
export async function getToken(): Promise<string | undefined> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token && !isTokenExpired(token) ? token : undefined;
}

/** Só pode ser chamada em Server Actions ou Route Handlers. */
export async function setToken(token: string) {
  const exp = getTokenExpiration(token);
  const remaining = exp === null ? 0 : Math.floor(exp - Date.now() / 1000);
  if (remaining <= 0) throw new Error("Sessão inválida ou expirada.");
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // o JavaScript do navegador não consegue ler o token
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.min(SESSION_MAX_AGE_SECONDS, remaining),
  });
}

/** Só pode ser chamada em Server Actions ou Route Handlers. */
export async function clearToken() {
  (await cookies()).delete(SESSION_COOKIE);
}

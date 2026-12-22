/**
 * Constantes de sessão compartilhadas entre o proxy (src/proxy.ts) e o servidor.
 * Este arquivo não pode importar nada de `next/headers`.
 */
export const SESSION_COOKIE = "ct_token";

/** Teto local de duração da sessão, limitado também pelo exp do JWT. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 2;

export const PUBLIC_ROUTES = ["/login", "/cadastro"] as const;
export const DEFAULT_PRIVATE_ROUTE = "/feed";

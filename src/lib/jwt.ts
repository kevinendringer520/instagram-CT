/**
 * Lê o `exp` de um JWT SEM verificar a assinatura.
 * Serve apenas para a experiência do usuário (redirecionar antes de uma
 * requisição falhar). Quem garante a segurança é o backend, que valida o token.
 */
export function getTokenExpiration(token: string): number | null {
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return null;
  const [header, payload, signature] = token.split(".");

  try {
    const decode = (part: string) => atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const { alg } = JSON.parse(decode(header));
    if (typeof alg !== "string" || !alg.trim() || alg.toLowerCase() === "none") return null;
    decode(signature);
    const { exp } = JSON.parse(decode(payload));
    return typeof exp === "number" && Number.isFinite(exp) ? exp : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, now: number = Date.now()): boolean {
  const exp = getTokenExpiration(token);
  if (exp === null) return true;
  return exp * 1000 <= now;
}

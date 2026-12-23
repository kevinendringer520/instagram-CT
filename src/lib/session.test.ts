import { afterEach, describe, expect, it, vi } from "vitest";
import { clearToken, getToken, setToken } from "./session";
import { SESSION_COOKIE } from "./session-config";

const { get, set, remove, expiration, expired } = vi.hoisted(() => ({
  get: vi.fn(), set: vi.fn(), remove: vi.fn(), expiration: vi.fn(), expired: vi.fn(),
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get, set, delete: remove }) }));
vi.mock("./jwt", () => ({ getTokenExpiration: expiration, isTokenExpired: expired }));

describe("Sessão com cookie e expiração simulados", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it("retorna o token do cookie quando a sessão está válida", async () => {
    get.mockReturnValueOnce({ value: "token-sintetico" });
    expired.mockReturnValueOnce(false);
    await expect(getToken()).resolves.toBe("token-sintetico");
    expect(get).toHaveBeenCalledWith(SESSION_COOKIE);
    expect(expired).toHaveBeenCalledWith("token-sintetico");
  });

  it("ignora o token expirado", async () => {
    get.mockReturnValueOnce({ value: "token-expirado" });
    expired.mockReturnValueOnce(true);
    await expect(getToken()).resolves.toBeUndefined();
    expect(expired).toHaveBeenCalledWith("token-expirado");
  });

  it("não verifica expiração quando o cookie está ausente", async () => {
    get.mockReturnValueOnce(undefined);
    await expect(getToken()).resolves.toBeUndefined();
    expect(expired).not.toHaveBeenCalled();
  });

  it("remove apenas o cookie de sessão ao sair", async () => {
    await clearToken();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith(SESSION_COOKIE);
  });

  it.each([[60, 60], [10000, 7200]])("limita a sessão com %i segundos restantes", async (ttl, maxAge) => {
    vi.spyOn(Date, "now").mockReturnValue(1000);
    expiration.mockReturnValueOnce(ttl + 1);
    await setToken("jwt-token");
    expect(set).toHaveBeenCalledWith(SESSION_COOKIE, expect.any(String), expect.objectContaining({
      httpOnly: true, sameSite: "lax", maxAge,
    }));
  });

  it("não grava sessão expirada", async () => {
    expiration.mockReturnValueOnce(0);
    await expect(setToken("jwt-token")).rejects.toThrow();
    expect(set).not.toHaveBeenCalled();
  });
});

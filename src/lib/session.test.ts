import { afterEach, describe, expect, it, vi } from "vitest";
import { setToken } from "./session";
import { SESSION_COOKIE } from "./session-config";

const { set, expiration } = vi.hoisted(() => ({ set: vi.fn(), expiration: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ set }) }));
vi.mock("./jwt", () => ({ getTokenExpiration: expiration }));

describe("Duração do cookie com expiração simulada", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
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

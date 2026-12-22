import { beforeEach, describe, expect, it, vi } from "vitest";
import { authedRequest } from "./http";

// Só a presença da sessão interessa aqui. O cliente HTTP nunca é criado.
const { hasSession, createApi, redirect } = vi.hoisted(() => ({
  hasSession: vi.fn<() => Promise<boolean>>(),
  createApi: vi.fn(),
  redirect: vi.fn(() => { throw new Error("Redirecionamento"); }),
}));

vi.mock("@/lib/session", () => ({ getToken: hasSession }));
vi.mock("@/lib/api", () => ({ createApi }));
vi.mock("next/navigation", () => ({ redirect }));

describe("authedRequest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hasSession.mockResolvedValue(true);
  });

  it("interrompe a operação antes da chamada HTTP sem sessão", async () => {
    hasSession.mockResolvedValue(false);
    const request = vi.fn();
    await expect(authedRequest(request)).rejects.toThrow("Redirecionamento");
    expect(redirect).toHaveBeenCalledWith("/logout");
    expect(createApi).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
  });

  it("redireciona quando o servidor recusa a sessão", async () => {
    const request = vi.fn().mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
    await expect(authedRequest(request)).rejects.toThrow("Redirecionamento");
    expect(redirect).toHaveBeenCalledWith("/logout");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([403, 404, 500])("preserva o erro %i sem encerrar a sessão", async (status) => {
    const error = { isAxiosError: true, response: { status } };
    await expect(authedRequest(vi.fn().mockRejectedValue(error))).rejects.toBe(error);
    expect(redirect).not.toHaveBeenCalled();
  });
});

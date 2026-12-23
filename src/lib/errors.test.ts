import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { NETWORK_ERROR_MESSAGE, getApiErrorMessage, getApiErrorStatus, getPhotoUploadError } from "./errors";

function axiosErrorWith(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError("falhou", "ERR", config, null, { status, data, statusText: "", headers: {}, config });
}

describe("getPhotoUploadError", () => {
  it("distingue demora, perda de conexão e resposta do servidor sem expor detalhes internos", () => {
    expect(getPhotoUploadError(new AxiosError("timeout", "ECONNABORTED"))).toMatch(/demorou demais/);
    expect(getPhotoUploadError(new AxiosError("offline"))).toMatch(/Conexão interrompida/);
    expect(getPhotoUploadError(axiosErrorWith(415, {}))).toMatch(/formato/);
    const mensagem = getPhotoUploadError(axiosErrorWith(500, { message: "detalhes internos" }));
    expect(mensagem).toMatch(/antes de reenviar/);
    expect(mensagem).not.toContain("detalhes internos");
    expect(getPhotoUploadError(axiosErrorWith(409, {}))).toBeUndefined();
  });
});

describe("getApiErrorMessage", () => {
  it("usa a mensagem enviada pelo backend", () => {
    expect(getApiErrorMessage(axiosErrorWith(409, { message: "Usuario ja existe" }), "fallback")).toBe("Usuario ja existe");
  });

  it("usa o fallback quando não há mensagem", () => {
    expect(getApiErrorMessage(axiosErrorWith(500, {}), "fallback")).toBe("fallback");
    expect(getApiErrorMessage(new Error("qualquer"), "fallback")).toBe("fallback");
  });

  it("avisa quando o servidor não responde", () => {
    expect(getApiErrorMessage(new AxiosError("Network Error"), "fallback")).toBe(NETWORK_ERROR_MESSAGE);
  });
});

describe("getApiErrorStatus", () => {
  it("retorna o status HTTP do erro do Axios", () => {
    expect(getApiErrorStatus(axiosErrorWith(401, {}))).toBe(401);
    expect(getApiErrorStatus(new Error("x"))).toBeUndefined();
  });
});

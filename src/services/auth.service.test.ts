import { describe, expect, it, vi } from "vitest";
import { login, register } from "./auth.service";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api", () => ({ createApi: () => ({ post }) }));

describe("Contrato de autenticação com HTTP simulado", () => {
  const input = { nome: "Teste", email: "teste@example.com", senha: "abcd1!", confirmarSenha: "abcd1!" };

  it("envia só os campos da API e exige 201 no cadastro", async () => {
    post.mockResolvedValueOnce({ status: 201 });
    await register(input);
    expect(post).toHaveBeenCalledWith("/user", {
      username: input.nome, email: input.email, password: input.senha,
    });
    post.mockResolvedValueOnce({ status: 200 });
    await expect(register(input)).rejects.toThrow();
  });

  it("preserva o access_token recebido no login sem exigir outros dados de perfil", async () => {
    const header = btoa(JSON.stringify({ alg: "HS256" })).replace(/=+$/, "");
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 })).replace(/=+$/, "");
    const token = `${header}.${payload}.assinatura`;
    post.mockResolvedValueOnce({ status: 200, data: { access_token: token } });
    await expect(login(input)).resolves.toBe(token);
  });

  it("envia email e password e recusa resposta sem access_token", async () => {
    post.mockResolvedValueOnce({ status: 200, data: {} });
    await expect(login(input)).rejects.toThrow();
    expect(post).toHaveBeenCalledWith("/login", { email: input.email, password: input.senha });
  });
});

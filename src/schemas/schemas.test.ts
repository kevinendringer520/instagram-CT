import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

describe("loginSchema", () => {
  it("aceita credenciais válidas", () => {
    expect(loginSchema.safeParse({ email: "a@ct.com", senha: "1234" }).success).toBe(true);
  });

  it("recusa senha vazia", () => {
    const result = loginSchema.safeParse({ email: "a@ct.com", senha: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["senha"]);
  });
});

describe("registerSchema", () => {
  const valid = { nome: "Fulano", email: "f@ct.com", senha: "12345!", confirmarSenha: "12345!" };

  it("aceita um cadastro válido", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("aceita nome com 15 caracteres e senha com 6", () => {
    expect(registerSchema.safeParse({
      ...valid, nome: "a".repeat(15), senha: "abcd1!", confirmarSenha: "abcd1!",
    }).success).toBe(true);
  });

  it("recusa nome com 16 caracteres e senha com 3", () => {
    const result = registerSchema.safeParse({
      ...valid, nome: "a".repeat(16), senha: "ab!", confirmarSenha: "ab!",
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(["nome", "senha"]);
  });

  it("recusa senha sem caractere especial", () => {
    expect(registerSchema.safeParse({ ...valid, senha: "123456", confirmarSenha: "123456" }).success).toBe(false);
  });

  it("acusa erro em confirmarSenha quando as senhas diferem", () => {
    const result = registerSchema.safeParse({ ...valid, confirmarSenha: "outra-senha" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({ path: ["confirmarSenha"], message: "As senhas não coincidem" });
  });

  it("recusa nome só com espaços", () => {
    expect(registerSchema.safeParse({ ...valid, nome: "   " }).success).toBe(false);
  });
});

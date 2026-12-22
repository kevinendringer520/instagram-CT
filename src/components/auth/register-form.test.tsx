import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerAction } from "@/actions/auth";
import { initialFormState } from "@/lib/form-state";
import { register } from "@/services/auth.service";
import { RegisterForm } from "./register-form";

// Testa o formulário, a action e o schema sem rede, sessão ou navegação real.
vi.mock("@/services/auth.service", () => ({ register: vi.fn() }));
vi.mock("@/lib/session", () => ({ setToken: vi.fn(), clearToken: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));

const cadastro = { nome: "Teste", email: "teste@example.com", senha: "abcd", confirmarSenha: "abcd" };

describe("RegisterForm", () => {
  beforeEach(() => vi.resetAllMocks());

  it("oferece retorno ao login e informa erros locais sem enviar dados inválidos", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    expect(screen.getByRole("link", { name: "Voltar ao login" })).toHaveAttribute("href", "/login");
    const email = screen.getByLabelText("E-mail");
    const senha = screen.getByLabelText("Senha");
    const confirmar = screen.getByLabelText("Confirmar senha");
    expect(senha).toHaveAttribute("type", "password");
    expect(confirmar).toHaveAttribute("type", "password");
    await user.type(email, "invalido");
    await user.type(senha, "abc");
    await user.type(confirmar, "abcd");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    await screen.findByText("As senhas não coincidem");
    expect(screen.getByLabelText("Nome de usuário")).toBeInvalid();
    expect(email).toHaveAccessibleDescription("Informe um e-mail válido");
    expect(senha).toHaveAccessibleDescription("A senha deve ter no mínimo 4 caracteres");
    expect(confirmar).toHaveAccessibleDescription("As senhas não coincidem");
    expect(register).not.toHaveBeenCalled();
  });

  it("bloqueia reenvio e preserva apenas nome e e-mail em caso de conflito", async () => {
    const user = userEvent.setup();
    let falhar!: (error: unknown) => void;
    vi.mocked(register).mockReturnValueOnce(new Promise((_, reject) => { falhar = reject; }));
    render(<RegisterForm />);
    const nome = screen.getByLabelText("Nome de usuário");
    const email = screen.getByLabelText("E-mail");
    const senha = screen.getByLabelText("Senha");
    const confirmar = screen.getByLabelText("Confirmar senha");
    await user.type(nome, cadastro.nome);
    await user.type(email, cadastro.email);
    await user.type(senha, cadastro.senha);
    await user.type(confirmar, cadastro.confirmarSenha);
    const button = screen.getByRole("button", { name: "Cadastrar" });
    await user.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Cadastrando...");
    await user.click(button);
    expect(register).toHaveBeenCalledTimes(1);

    falhar({ isAxiosError: true, response: { status: 409 } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Já existe uma conta com este e-mail.");
    expect(email).toHaveAccessibleDescription("E-mail já cadastrado");
    expect(nome).toHaveValue(cadastro.nome);
    expect(email).toHaveValue(cadastro.email);
    expect(senha).toHaveValue("");
    expect(confirmar).toHaveValue("");
    expect(button).toBeEnabled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("redireciona ao login com confirmação após cadastro bem-sucedido", async () => {
    vi.mocked(register).mockResolvedValueOnce(undefined);
    const data = new FormData();
    for (const [key, value] of Object.entries(cadastro)) data.set(key, value);
    await registerAction(initialFormState, data);
    expect(register).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledWith("/login");
  });
});

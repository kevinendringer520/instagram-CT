import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "@/lib/errors";
import { login } from "@/services/auth.service";
import { LoginForm } from "./login-form";

// A action e o schema são reais. Rede, sessão e navegação ficam isoladas.
vi.mock("@/services/auth.service", () => ({ login: vi.fn() }));
vi.mock("@/lib/session", () => ({ setToken: vi.fn(), clearToken: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));

describe("LoginForm", () => {
  beforeEach(() => vi.resetAllMocks());

  it("alterna a senha por clique e teclado sem apagar o valor nem enviar", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const envio = vi.fn();
    screen.getByRole("form", { name: "Entrar" }).addEventListener("submit", envio);
    const senha = screen.getByLabelText("Senha");
    expect(senha).toHaveAttribute("type", "password");
    await user.type(senha, "sintetica");
    await user.tab();
    const mostrar = screen.getByRole("button", { name: "Mostrar senha" });
    expect(mostrar).toHaveFocus();
    expect(mostrar).toHaveAttribute("type", "button");
    await user.keyboard("{Enter}");
    expect(senha).toHaveAttribute("type", "text");
    expect(senha).toHaveAttribute("autocomplete", "current-password");
    expect(senha).toHaveValue("sintetica");
    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(senha).toHaveAttribute("type", "password");
    expect(senha).toHaveValue("sintetica");
    expect(envio).not.toHaveBeenCalled();
  });

  it("oferece apenas o cadastro como alternativa ao login", () => {
    render(<LoginForm />);

    expect(screen.queryByText(/Conta criada/)).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Clique aqui para se cadastrar!" }))
      .toHaveAttribute("href", "/cadastro");
    expect(screen.queryByText(/Não possui senha|recuperação de senha/i)).not.toBeInTheDocument();
  });

  it("associa os erros aos campos inválidos sem chamar o serviço", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const email = screen.getByLabelText("E-mail");
    const senha = screen.getByLabelText("Senha");
    expect(senha).toHaveAttribute("type", "password");
    await user.type(email, "invalido");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await screen.findByText("Informe um e-mail válido");
    expect(email).toHaveAccessibleDescription("Informe um e-mail válido");
    expect(senha).toHaveAccessibleDescription("Informe sua senha");
    expect(login).not.toHaveBeenCalled();
  });

  it("bloqueia reenvio e preserva apenas o e-mail após falha de rede", async () => {
    const user = userEvent.setup();
    let falhar!: (error: Error) => void;
    vi.mocked(login).mockReturnValueOnce(new Promise((_, reject) => { falhar = reject; }));
    render(<LoginForm />);
    const email = screen.getByLabelText("E-mail");
    const senha = screen.getByLabelText("Senha");
    await user.type(email, "teste@example.com");
    await user.type(senha, "sintetica");
    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(senha).toHaveAttribute("type", "text");
    const button = screen.getByRole("button", { name: "Entrar" });
    await user.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Entrando...");
    await user.click(button);
    expect(login).toHaveBeenCalledTimes(1);
    expect(login).toHaveBeenCalledWith({ email: "teste@example.com", senha: "sintetica" });

    falhar(new AxiosError("offline"));
    expect(await screen.findByRole("alert")).toHaveTextContent(NETWORK_ERROR_MESSAGE);
    expect(button).toBeEnabled();
    expect(email).toHaveValue("teste@example.com");
    expect(senha).toHaveValue("");
  });
});

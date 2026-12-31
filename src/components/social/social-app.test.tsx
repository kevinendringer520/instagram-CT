import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SocialApp } from "./social-app";

describe("SocialApp com dados de demonstração", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("mostra a nova imagem no feed e na grade somente até desmontar a demonstração", async () => {
    const user = userEvent.setup();
    // O jsdom não fornece decodificação de imagens.
    vi.stubGlobal("Image", class { async decode() {} });
    const demo = render(<SocialApp />);
    await user.click(screen.getByRole("link", { name: "Criar publicação" }));
    const input = await screen.findByLabelText("Imagem da publicação");
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.getByText(/demonstração/i)).toBeVisible();
    expect(screen.getByText(/Dados fictícios/)).toBeVisible();
    await user.upload(input, new File(["mock"], "local.png", { type: "image/png" }));
    await screen.findByAltText("Prévia da imagem");
    await user.type(screen.getByLabelText("Legenda"), "Encontro local");
    await user.click(screen.getByRole("button", { name: "Publicar" }));
    expect(await screen.findByText("Encontro local")).toBeVisible();
    expect(screen.getByRole("complementary")).toBeVisible();
    await user.click(screen.getByRole("link", { name: "Meu perfil" }));
    expect(await screen.findByText("3 publicações")).toBeVisible();
    expect(screen.getByAltText("Encontro local")).toBeVisible();
    demo.unmount();
    render(<SocialApp />);
    expect(screen.getByText("2 publicações")).toBeVisible();
    expect(screen.queryByAltText("Encontro local")).toBeNull();
  });

  it("aplica a edição somente ao perfil local e permite cancelar", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/demo#editar");
    render(<SocialApp />);
    await user.clear(screen.getByLabelText("Nome de usuário"));
    await user.type(screen.getByLabelText("Nome de usuário"), "novo.usuario");
    await user.click(screen.getByRole("button", { name: "Aplicar alterações" }));
    await screen.findByRole("link", { name: "Editar perfil" });
    expect(within(screen.getByRole("main")).getByText(/@novo.usuario/)).toBeVisible();
    await user.click(screen.getByRole("link", { name: "Editar perfil" }));
    await user.clear(await screen.findByLabelText("Nome"));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await screen.findByRole("link", { name: "Editar perfil" });
    expect(within(screen.getByRole("main")).getByText("Beatriz Lima")).toBeVisible();
  });

  it("oferece os destinos do feed e permite acessar o próprio perfil", async () => {
    const user = userEvent.setup();
    render(<SocialApp />);
    expect(screen.getByRole("link", { name: "@ana.costa" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Feed" })).toHaveAttribute("href", "#feed");
    expect(screen.getByRole("link", { name: "Criar publicação" })).toHaveAttribute("href", "#criar");
    expect(screen.getByRole("link", { name: "Buscar" })).toHaveAttribute("href", "#buscar");
    const perfil = screen.getByRole("link", { name: "Meu perfil" });
    expect(perfil).toHaveAttribute("href", "#perfil/eu");
    await user.click(perfil);
    expect(await screen.findByRole("link", { name: "Editar perfil" })).toHaveAttribute("href", "#editar");
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("filtra perfis e abre o perfil de outro membro sem opção de edição", async () => {
    const user = userEvent.setup();
    render(<SocialApp />);
    await user.click(screen.getByRole("link", { name: "Buscar" }));
    const busca = await screen.findByRole("searchbox");
    const resultados = within(screen.getByRole("main"));
    await user.type(busca, "inexistente");
    expect(resultados.getByRole("status")).toHaveTextContent("Nenhum usuário encontrado.");
    await user.clear(busca);
    await user.type(busca, "leo");
    expect(resultados.queryByRole("link", { name: /ana\.costa/i })).not.toBeInTheDocument();
    await user.click(resultados.getByRole("link", { name: /leo\.alves/i }));
    expect(await screen.findByText(/Entre projetos, trilhas e ilustrações/)).toBeVisible();
    expect(within(screen.getByRole("complementary")).getByRole("link", { name: "Ver meu perfil" })).toHaveAttribute("href", "#perfil/eu");
    expect(screen.queryByRole("link", { name: "Editar perfil" })).not.toBeInTheDocument();
  });

  it("informa curtidas e comentários no link da foto da grade do próprio perfil", () => {
    window.history.replaceState(null, "", "/demo#perfil/eu");
    render(<SocialApp />);
    const foto = screen.getByRole("link", { name: /Estudo de linhas da ponte/ });
    expect(foto).toHaveAttribute("href", "#post/2");
    expect(foto).toHaveAccessibleName(/18 curtidas/);
    expect(foto).toHaveAccessibleName(/0 comentários/);
  });

  it("alterna a curtida local de uma publicação", async () => {
    const user = userEvent.setup();
    render(<SocialApp />);
    const curtir = screen.getAllByRole("button", { name: "Curtir", pressed: false })[0];
    await user.click(curtir);
    expect(curtir).toHaveAttribute("aria-pressed", "true");
    await user.click(curtir);
    expect(curtir).toHaveAttribute("aria-pressed", "false");
  });

  it("abre os detalhes e mantém o comentário local ao voltar à publicação", async () => {
    const user = userEvent.setup();
    render(<SocialApp />);
    await user.click(screen.getAllByRole("button", { name: "Comentar" })[0]);
    const campo = await screen.findByRole("textbox", { name: "Comentário" });
    expect(campo).toHaveFocus();
    expect(window.location.hash).toBe("#post/1");
    const texto = "Comentário de teste da comunidade";
    await user.type(campo, texto);
    await user.click(screen.getByRole("button", { name: "Enviar comentário" }));
    expect(screen.getByText(texto)).toBeVisible();
    expect(campo).toHaveValue("");
    await user.click(screen.getByRole("link", { name: "Feed" }));
    await screen.findByRole("link", { name: "Feed", current: "page" });
    await user.click(screen.getAllByRole("button", { name: "Comentar" })[0]);
    expect(await screen.findByText(texto)).toBeVisible();
  });
});

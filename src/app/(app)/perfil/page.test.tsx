import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProfilePage from "./page";

// Página, serviços e validação reais. Sessão e transporte simulados.
const { get, createApi } = vi.hoisted(() => {
  const get = vi.fn();
  return { get, createApi: vi.fn(() => ({ get })) };
});
vi.mock("@/lib/api", () => ({ createApi }));
vi.mock("@/lib/session", () => ({ getToken: async () => "sessao-sintetica" }));
vi.mock("@/actions/posts", () => ({ changePostAction: vi.fn(), likeAction: vi.fn() }));
vi.mock("@/components/profile/profile-forms", () => ({
  UpdateNameForm: () => null, UpdatePhotoForm: () => null,
}));

const usuario = { id: "b1224567-2020-4040-8000-123456789012", username: "membro_ct" };
const perfil = { ...usuario, fotoDePerfilUrl: "https://example.org/avatar.png", posts: [] };
const post = {
  id: "a1224567-2020-4040-8000-123456789012",
  userId: usuario.id,
  description: "Publicação sintética",
  photoUrl: "https://example.org/mock.png",
  createdAt: "2026-01-01T12:00:00.000Z",
};

async function renderPerfil(searchParams: Record<string, string> = {}) {
  render(await ProfilePage({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) }));
}

describe("Perfil autenticado", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    get.mockImplementation(async (path: string) => {
      if (path === "/my-posts") return { status: 200, data: { posts: [post] } };
      if (path === "/me") return { status: 200, data: usuario };
      if (path === "/users/membro_ct") return { status: 200, data: perfil };
      throw new Error("Rota inesperada");
    });
  });

  it("exibe a foto persistida, o username da sessão e as publicações da conta", async () => {
    await renderPerfil();
    expect(createApi.mock.calls).toEqual([["sessao-sintetica"], ["sessao-sintetica"], ["sessao-sintetica"]]);
    expect(get).toHaveBeenCalledWith("/me");
    expect(get).toHaveBeenCalledWith("/users/membro_ct");
    expect(screen.getByRole("img", { name: "Foto de membro_ct" })).toHaveAttribute("src", perfil.fotoDePerfilUrl);
    expect(screen.getByText("@membro_ct")).toBeInTheDocument();
    expect(screen.getByText(post.description)).toBeInTheDocument();
  });

  it.each(["falha na consulta", "outra conta", "foto ausente"])("preserva nome e posts sem foto em caso de %s", async caso => {
    const original = get.getMockImplementation()!;
    get.mockImplementation(async (path: string) => {
      if (path !== "/users/membro_ct") return original(path);
      if (caso === "falha na consulta") throw new Error("Falha simulada");
      const dados = caso === "outra conta" ? { id: post.id } : { fotoDePerfilUrl: null };
      return { status: 200, data: { ...perfil, ...dados } };
    });
    await renderPerfil();
    expect(screen.queryByRole("img", { name: "Foto de membro_ct" })).not.toBeInTheDocument();
    expect(screen.getByText("@membro_ct")).toBeInTheDocument();
    expect(screen.getByText(post.description)).toBeInTheDocument();
  });

  it("propaga o redirecionamento quando a consulta da foto recusa a sessão", async () => {
    const original = get.getMockImplementation()!;
    get.mockImplementation(async (path: string) => {
      if (path === "/users/membro_ct") throw { isAxiosError: true, response: { status: 401 } };
      return original(path);
    });
    await expect(renderPerfil()).rejects.toMatchObject({ digest: expect.stringContaining("/logout") });
  });

  it("propaga o redirecionamento para logout quando /me recusa a sessão", async () => {
    get.mockImplementation(async (path: string) => {
      if (path === "/me") throw { isAxiosError: true, response: { status: 401 } };
      return { status: 200, data: { posts: [] } };
    });
    await expect(renderPerfil()).rejects.toMatchObject({ digest: expect.stringContaining("/logout") });
  });

  it("preserva as publicações quando /me responde 404", async () => {
    get.mockImplementation(async (path: string) => {
      if (path === "/me") throw { isAxiosError: true, response: { status: 404 } };
      return { status: 200, data: { posts: [post] } };
    });
    await renderPerfil();
    expect(get).toHaveBeenCalledWith("/me");
    expect(screen.queryByText("@membro_ct")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar seu nome de usuário.");
    expect(screen.getByText(post.description)).toBeInTheDocument();
  });

  it("abre a busca sem consultar a conta autenticada", async () => {
    await renderPerfil({ buscar: "1" });
    expect(screen.getByRole("textbox", { name: "Nome de usuário exato" })).toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
  });
});

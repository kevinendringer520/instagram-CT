import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { KnownAuthorsProvider, RememberAuthor } from "@/components/social/known-authors";
import { listPosts } from "@/services/post.service";
import { getCurrentUser, getProfile } from "@/services/user.service";
import FeedPage from "./page";

vi.mock("@/services/post.service", () => ({ listPosts: vi.fn() }));
vi.mock("@/services/user.service", () => ({ getCurrentUser: vi.fn(), getProfile: vi.fn() }));
vi.mock("@/actions/posts", () => ({ publishAction: vi.fn(), likeAction: vi.fn(), changePostAction: vi.fn() }));

const conta = { id: "00000000-0000-4000-8000-000000000001", username: "ana" };
const visitado = { id: "00000000-0000-4000-8000-000000000002", name: "bruno", avatarUrl: null };
const desconhecido = "00000000-0000-4000-8000-000000000003";
const posts = [conta.id, visitado.id, desconhecido].map((userId, i) => ({
  id: `00000000-0000-4000-8000-00000000001${i}`,
  userId,
  description: `Publicação ${i + 1}`,
  createdAt: "2026-01-02T12:00:00Z",
  photoUrl: `https://example.org/post-${i}.png`,
}));

async function abrirFeed() {
  const pagina = await FeedPage({ params: Promise.resolve({}), searchParams: Promise.resolve({}) });
  const { rerender } = render(
    <KnownAuthorsProvider><RememberAuthor author={visitado} /></KnownAuthorsProvider>,
  );
  rerender(<KnownAuthorsProvider>{pagina}</KnownAuthorsProvider>);
  return screen.getAllByRole("article").map(item => within(item));
}

describe("Autores das publicações no feed", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listPosts).mockResolvedValue(posts);
    vi.mocked(getCurrentUser).mockResolvedValue(conta);
    vi.mocked(getProfile).mockResolvedValue({
      id: conta.id, name: conta.username, avatarUrl: "https://example.org/ana.png", posts: [],
    });
  });

  it("associa cada publicação ao autor correto e só oferece links para perfis conhecidos", async () => {
    const [proprio, conhecido, outro] = await abrirFeed();
    expect(proprio.getByRole("link", { name: "Abrir perfil de @ana" })).toHaveAttribute("href", "/perfil");
    expect(proprio.getByRole("img", { name: "Foto de ana" })).toHaveAttribute("src", "https://example.org/ana.png");
    expect(conhecido.getByRole("link", { name: "Abrir perfil de @bruno" }))
      .toHaveAttribute("href", `/perfil?usuario=bruno&autorId=${visitado.id}`);
    expect(conhecido.getByRole("img", { name: "Avatar de bruno" })).toHaveTextContent("B");
    expect(outro.getByText("Autor indisponível")).toBeVisible();
    expect(outro.queryByRole("link")).not.toBeInTheDocument();
    expect(getProfile).toHaveBeenCalledTimes(1);
    expect(getProfile).toHaveBeenCalledWith(conta.username);
  });

  it("mantém o feed e o perfil visitado quando /me falha", async () => {
    vi.mocked(getCurrentUser).mockRejectedValueOnce(new Error("Conta indisponível"));
    const [proprio, conhecido, outro] = await abrirFeed();
    expect(proprio.getByText("Autor indisponível")).toBeVisible();
    expect(proprio.queryByRole("link")).not.toBeInTheDocument();
    expect(conhecido.getByRole("link", { name: "Abrir perfil de @bruno" })).toBeVisible();
    expect(outro.getByText("Publicação 3")).toBeVisible();
    expect(getProfile).not.toHaveBeenCalled();
  });

  it("mantém a identidade da conta mesmo se a consulta da foto falhar", async () => {
    vi.mocked(getProfile).mockRejectedValueOnce(new Error("Perfil indisponível"));
    const [proprio] = await abrirFeed();
    expect(proprio.getByRole("link", { name: "Abrir perfil de @ana" })).toHaveAttribute("href", "/perfil");
    expect(proprio.getByRole("img", { name: "Avatar de ana" })).toHaveTextContent("A");
  });
});

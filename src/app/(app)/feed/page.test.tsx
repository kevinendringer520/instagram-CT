import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listPosts } from "@/services/post.service";
import { getCurrentUser, getProfile } from "@/services/user.service";
import FeedPage from "./page";

vi.mock("@/services/post.service", () => ({ listPosts: vi.fn() }));
vi.mock("@/services/user.service", () => ({ getCurrentUser: vi.fn(), getProfile: vi.fn() }));
vi.mock("@/actions/posts", () => ({ publishAction: vi.fn(), likeAction: vi.fn(), changePostAction: vi.fn() }));

const conta = { id: "00000000-0000-4000-8000-000000000001", username: "ana" };
const autores = [
  { username: conta.username, avatarUrl: "https://example.org/ana.png" },
  { username: "bruno", avatarUrl: "https://example.org/bruno.png" },
  { username: "carla", avatarUrl: null },
  null,
];
const posts = autores.map((author, i) => ({
  id: `00000000-0000-4000-8000-00000000001${i}`,
  userId: `00000000-0000-4000-8000-00000000000${i + 1}`,
  author,
  description: `Publicação ${i + 1}`,
  createdAt: "2026-01-02T12:00:00Z",
  photoUrl: `https://example.org/post-${i}.png`,
}));

async function abrirFeed() {
  const pagina = await FeedPage({ params: Promise.resolve({}), searchParams: Promise.resolve({}) });
  render(pagina);
  return screen.getAllByRole("article").map(item => within(item));
}

describe("Autores das publicações no feed", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listPosts).mockResolvedValue(posts);
    vi.mocked(getCurrentUser).mockResolvedValue(conta);
  });

  it("associa cada publicação ao autor correto e só oferece links para perfis conhecidos", async () => {
    const [proprio, conhecido, semFoto, outro] = await abrirFeed();
    expect(proprio.getByRole("link", { name: "Abrir perfil de @ana" })).toHaveAttribute("href", "/perfil");
    expect(proprio.getByRole("img", { name: "Foto de ana" })).toHaveAttribute("src", "https://example.org/ana.png");
    expect(conhecido.getByRole("link", { name: "Abrir perfil de @bruno" }))
      .toHaveAttribute("href", `/perfil?usuario=bruno&autorId=${posts[1].userId}`);
    expect(conhecido.getByRole("img", { name: "Foto de bruno" })).toHaveAttribute("src", "https://example.org/bruno.png");
    expect(semFoto.getByRole("img", { name: "Avatar de carla" })).toHaveTextContent("C");
    expect(outro.getByText("Autor indisponível")).toBeVisible();
    expect(outro.queryByRole("link")).not.toBeInTheDocument();
    expect(getProfile).not.toHaveBeenCalled();
  });

  it("mantém os links públicos dos autores quando /me falha", async () => {
    vi.mocked(getCurrentUser).mockRejectedValueOnce(new Error("Conta indisponível"));
    const [proprio, conhecido] = await abrirFeed();
    expect(proprio.getByRole("link", { name: "Abrir perfil de @ana" }))
      .toHaveAttribute("href", `/perfil?usuario=ana&autorId=${conta.id}`);
    expect(conhecido.getByRole("link", { name: "Abrir perfil de @bruno" }))
      .toHaveAttribute("href", `/perfil?usuario=bruno&autorId=${posts[1].userId}`);
    expect(getProfile).not.toHaveBeenCalled();
  });

  it("usa o ID da conta para reconhecer a própria publicação após mudança de nome", async () => {
    vi.mocked(getCurrentUser).mockResolvedValueOnce({ ...conta, username: "ana_nova" });
    const [proprio] = await abrirFeed();
    expect(proprio.getByRole("link", { name: "Abrir perfil de @ana" })).toHaveAttribute("href", "/perfil");
    expect(getProfile).not.toHaveBeenCalled();
  });
});

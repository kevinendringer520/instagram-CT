import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { likeAction, changePostAction } from "@/actions/posts";
import { feedPostsSchema } from "@/schemas/post";
import { PostList } from "./post-list";

vi.mock("@/actions/posts", () => ({ likeAction: vi.fn(), changePostAction: vi.fn() }));

const post = {
  id: "00000000-0000-4000-8000-000000000001",
  userId: "00000000-0000-4000-8000-000000000002",
  createdAt: "2026-01-02T12:00:00Z",
  photoUrl: "https://example.org/foto.png",
  description: "Foto de teste",
};

beforeEach(() => vi.resetAllMocks());

it("agrupa emojis finais com a última palavra sem alterar o texto da legenda", () => {
  const description = "Visita ao campus\nFim de tarde ☀️ 👩🏽‍🎨";
  render(<PostList posts={[{ ...post, description }]} />);
  const ending = screen.getByText("tarde ☀️ 👩🏽‍🎨");
  expect(ending.closest("p")?.textContent).toBe(description);
});

it("exibe as curtidas recebidas no feed sem enviar ações e protege a foto já curtida do duplo clique", async () => {
  const user = userEvent.setup();
  const { posts } = feedPostsSchema.parse({
    posts: [
      { ...post, author: null, liked: true, likesCount: 12 },
      { ...post, id: "00000000-0000-4000-8000-000000000004", description: "Outra foto", author: null, liked: false, likesCount: 0 },
    ],
  });
  render(<PostList posts={posts} />);
  expect(screen.getByRole("button", { name: "Descurtir · 12", pressed: true })).toBeVisible();
  expect(screen.getByRole("button", { name: "Curtir · 0", pressed: false })).toBeVisible();
  expect(likeAction).not.toHaveBeenCalled();

  await user.dblClick(screen.getByRole("img", { name: post.description }));
  expect(likeAction).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Descurtir · 12", pressed: true })).toBeVisible();
});

it("bloqueia o segundo clique no coração durante o envio e permite repetir pelo teclado após rejeição", async () => {
  const user = userEvent.setup();
  let rejeitar!: (erro: Error) => void;
  vi.mocked(likeAction)
    .mockReturnValueOnce(new Promise((_, reject) => { rejeitar = reject; }))
    .mockResolvedValueOnce({ status: "success", result: { liked: true, likesCount: 1 } });
  render(<PostList posts={[post]} />);
  const curtir = screen.getByRole("button", { name: "Curtir" });
  const coracao = curtir.querySelector("svg");
  if (!coracao) throw new Error("Ícone de coração ausente");
  await user.click(coracao);
  expect(curtir).toBeDisabled();
  await user.click(curtir);
  expect(likeAction).toHaveBeenCalledTimes(1);

  rejeitar(new Error("Falha de transporte simulada"));
  expect(await screen.findByRole("alert")).toHaveTextContent(/Não foi possível confirmar a curtida/);
  const repetir = await screen.findByRole("button", { name: "Curtir" });
  expect(repetir).toBeEnabled();
  expect(repetir).not.toHaveAttribute("aria-pressed");
  repetir.focus();
  await user.keyboard("{Enter}");
  expect(await screen.findByRole("button", { name: "Descurtir · 1", pressed: true })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(likeAction).toHaveBeenCalledTimes(2);
  expect(likeAction).toHaveBeenLastCalledWith(post.id);
});

it("permite curtir e descurtir publicação de terceiro sem autor disponível e mantém a última confirmação em caso de erro", async () => {
  const user = userEvent.setup();
  const conta = { id: "00000000-0000-4000-8000-000000000003", name: "ana", avatarUrl: null };
  vi.mocked(likeAction)
    .mockResolvedValueOnce({ status: "success", result: { liked: true, likesCount: 3 } })
    .mockResolvedValueOnce({ status: "error", message: "Falha ao descurtir." })
    .mockResolvedValueOnce({ status: "success", result: { liked: false, likesCount: 2 } });
  render(<PostList posts={[{ ...post, author: null }]} currentUserId={conta.id} />);
  expect(screen.getByText("Autor indisponível")).toBeVisible();
  const button = screen.getByRole("button", { name: "Curtir" });
  expect(button).not.toHaveAttribute("aria-pressed");
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(screen.getAllByRole("img")).toHaveLength(1);
  await user.click(button);
  const descurtir = await screen.findByRole("button", { name: "Descurtir · 3", pressed: true });
  expect(descurtir).toBeVisible();
  expect(likeAction).toHaveBeenCalledWith(post.id);
  await user.click(descurtir);
  expect(await screen.findByRole("alert")).toHaveTextContent("Falha ao descurtir.");
  const repetir = screen.getByRole("button", { name: "Descurtir · 3", pressed: true });
  expect(repetir).toBeEnabled();
  await user.click(repetir);
  expect(await screen.findByRole("button", { name: "Curtir · 2", pressed: false })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(vi.mocked(likeAction).mock.calls).toEqual([[post.id], [post.id], [post.id]]);
});

it("curte com duplo clique na foto sem repetir a operação nem descurtir uma curtida confirmada", async () => {
  const user = userEvent.setup();
  vi.mocked(likeAction).mockResolvedValue({ status: "success", result: { liked: true, likesCount: 1 } });
  render(<PostList posts={[post]} />);
  const foto = screen.getByRole("img", { name: post.description });

  await user.dblClick(foto);
  expect(await screen.findByRole("button", { name: "Descurtir · 1", pressed: true })).toBeVisible();
  expect(likeAction).toHaveBeenCalledTimes(1);

  await user.dblClick(foto);
  expect(likeAction).toHaveBeenCalledTimes(1);
});

it("ignora novos duplos cliques na foto enquanto a curtida está pendente", async () => {
  const user = userEvent.setup();
  let confirmar!: (resposta: { status: "success"; result: { liked: boolean; likesCount: number } }) => void;
  vi.mocked(likeAction).mockReturnValue(new Promise(resolve => { confirmar = resolve; }));
  render(<PostList posts={[post]} />);
  const foto = screen.getByRole("img", { name: post.description });

  await user.dblClick(foto);
  await user.dblClick(foto);
  expect(likeAction).toHaveBeenCalledTimes(1);

  confirmar({ status: "success", result: { liked: true, likesCount: 1 } });
  expect(await screen.findByRole("button", { name: "Descurtir · 1", pressed: true })).toBeVisible();
});

it("permite editar e cancelar a exclusão da própria publicação", async () => {
  const user = userEvent.setup();
  render(<PostList posts={[post]} own />);
  await user.click(screen.getByText("Editar"));
  expect(screen.getByRole("textbox")).toHaveValue(post.description);
  await user.click(screen.getByText("Cancelar"));
  await user.click(screen.getByText("Excluir"));
  expect(screen.getByText("Confirmar exclusão")).toBeVisible();
  await user.click(screen.getByText("Cancelar"));
  expect(changePostAction).not.toHaveBeenCalled();
});

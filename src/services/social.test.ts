import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPost, deletePost, listMyPosts, listPosts, toggleLike, updatePost } from "./post.service";
import { getProfile, updateName, updatePhoto } from "./user.service";

// Executa os serviços reais com um cliente local sem acesso à rede.
const api = vi.hoisted(() => ({
  get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn(),
}));
vi.mock("./http", async importOriginal => ({
  ...await importOriginal<typeof import("./http")>(),
  authedRequest: (request: (client: typeof api) => unknown) => request(api),
}));

const post = {
  id: "a1224567-2020-4040-8000-123456789012",
  userId: "b1224567-2020-4040-8000-123456789012",
  description: null,
  photoUrl: "https://example.org/mock.png",
  createdAt: "2026-01-01T12:00:00.000Z",
};
const foto = new File(["mock"], "mock.png", { type: "image/png" });

beforeEach(() => vi.resetAllMocks());

describe("Serviços de publicações", () => {
  it("extrai as publicações de /my-posts mesmo sem descrição", async () => {
    api.get.mockResolvedValue({ status: 200, data: { posts: [post] } });
    expect(await listMyPosts()).toEqual([post]);
    expect(api.get).toHaveBeenCalledWith("/my-posts");
  });

  it.each(["https://example.org/avatar.png", null])("preserva o autor do feed com avatar %s", async avatarUrl => {
    const author = { username: " membro_ct ", avatarUrl };
    api.get.mockResolvedValue({ status: 200, data: { posts: [{ ...post, author }] } });
    expect(await listPosts()).toEqual([{ ...post, author: { username: "membro_ct", avatarUrl } }]);
    expect(api.get).toHaveBeenCalledWith("/posts");
  });

  it("mantém o username quando a URL da foto é inválida", async () => {
    const author = { username: "teste", avatarUrl: "ftp://example.org/avatar.png" };
    api.get.mockResolvedValue({ status: 200, data: { posts: [{ ...post, author }] } });
    expect(await listPosts()).toEqual([{ ...post, author: { username: "teste", avatarUrl: null } }]);
  });

  it.each([
    post,
    { ...post, author: { username: " ", avatarUrl: null } },
  ])("mantém a publicação quando o autor está ausente ou inválido", async item => {
    api.get.mockResolvedValue({ status: 200, data: { posts: [item] } });
    expect(await listPosts()).toEqual([{ ...post, author: null }]);
  });

  it.each(["", "Saída de campo"])("envia a foto com descrição opcional '%s'", async (descricao) => {
    api.post.mockResolvedValue({ status: 201, data: { id: post.id } });
    expect(await createPost(foto, descricao)).toBe(post.id);
    const [path, body] = api.post.mock.calls[0];
    expect(path).toBe("/post");
    expect(api.post.mock.calls[0][2].timeout).toBe(30_000);
    expect(body).toBeInstanceOf(FormData);
    expect(body.get("foto")).toBe(foto);
    expect(body.get("descricao")).toBe(descricao || null);
  });

  it("altera apenas a descrição e exclui pelo id", async () => {
    api.patch.mockResolvedValue({ status: 204 });
    api.delete.mockResolvedValue({ status: 200 });
    await updatePost(post.id, "Nova legenda");
    expect(api.patch).toHaveBeenCalledWith(`/post/${post.id}`, { descricao: "Nova legenda" });
    await deletePost(post.id);
    expect(api.delete).toHaveBeenCalledWith(`/post/${post.id}`);
  });

  it("usa a contagem e o estado de curtida devolvidos pela API", async () => {
    const data = { liked: false, likesCount: 0 };
    api.post.mockResolvedValue({ status: 200, data });
    expect(await toggleLike(post.id)).toEqual(data);
    expect(api.post).toHaveBeenCalledWith(`/posts/${post.id}/like`, undefined, {
      headers: { "Content-Type": false },
    });
  });

  it("recusa uma lista inválida em vez de simular um feed vazio", async () => {
    api.get.mockResolvedValue({ status: 200, data: { posts: [{ ...post, id: "inválido" }] } });
    await expect(listPosts()).rejects.toThrow();
  });

  it("exige criação confirmada com status 201 e id válido", async () => {
    api.post.mockResolvedValueOnce({ status: 200, data: { id: post.id } })
      .mockResolvedValueOnce({ status: 201, data: {} });
    await expect(createPost(foto, "")).rejects.toThrow("Criação não confirmada.");
    await expect(createPost(foto, "")).rejects.toThrow();
  });
});

describe("Serviços de perfil", () => {
  it("converte o perfil sem foto e suas publicações", async () => {
    api.get.mockResolvedValue({
      status: 200,
      data: { id: post.userId, username: "teste", fotoDePerfilUrl: null, posts: [post] },
    });
    expect(await getProfile("teste")).toEqual({
      id: post.userId, name: "teste", avatarUrl: null, posts: [post],
    });
    expect(api.get).toHaveBeenCalledWith("/users/teste");
  });

  it("envia o nome em JSON e a foto em multipart", async () => {
    api.patch.mockResolvedValue({ status: 204 });
    await updateName({ nome: "teste" });
    expect(api.patch).toHaveBeenCalledWith("/my-name", { userName: "teste" });
    await updatePhoto(foto);
    const [path, body] = api.patch.mock.calls[1];
    expect(path).toBe("/user");
    expect(api.patch.mock.calls[1][2].timeout).toBe(30_000);
    expect(body).toBeInstanceOf(FormData);
    expect([...body.entries()]).toEqual([["foto", foto]]);
  });
});

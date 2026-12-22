import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { initialFormState } from "@/lib/form-state";
import * as posts from "@/services/post.service";
import { changePostAction, likeAction } from "./posts";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/services/post.service", () => ({
  listMyPosts: vi.fn(), deletePost: vi.fn(), updatePost: vi.fn(), toggleLike: vi.fn(),
}));

const id = "12345678-1234-4012-9012-123456789abc";

describe("Alterações de publicação com serviço isolado", () => {
  beforeEach(() => vi.resetAllMocks());

  it("não envia IDs inválidos ao serviço", async () => {
    expect((await likeAction("local")).status).toBe("error");
    expect(posts.toggleLike).not.toHaveBeenCalled();
  });

  it.each(["edit", "delete"])("bloqueia %s fora da lista de publicações próprias", async command => {
    vi.mocked(posts.listMyPosts).mockResolvedValue([]);
    const form = new FormData();
    form.set("command", command);
    form.set("descricao", "Teste");
    expect((await changePostAction(id, initialFormState, form)).status).toBe("error");
    expect(posts.deletePost).not.toHaveBeenCalled();
    expect(posts.updatePost).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("só revalida o feed e o perfil após alteração confirmada", async () => {
    vi.mocked(posts.listMyPosts).mockResolvedValue([{
      id, userId: "a1224567-2020-4040-8000-123456789012",
      description: null, photoUrl: "https://example.org/mock.png", createdAt: "2026-01-01T12:00:00Z",
    }]);
    const form = new FormData();
    form.set("command", "edit");
    form.set("descricao", "   ");
    await changePostAction(id, initialFormState, form);
    expect(posts.updatePost).not.toHaveBeenCalled();
    form.set("descricao", "Nova legenda");
    await changePostAction(id, initialFormState, form);
    expect(posts.updatePost).toHaveBeenCalledWith(id, "Nova legenda");
    expect(revalidatePath).toHaveBeenCalledWith("/feed");
    expect(revalidatePath).toHaveBeenCalledWith("/perfil");
  });
});

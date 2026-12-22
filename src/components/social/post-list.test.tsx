import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { likeAction, changePostAction } from "@/actions/posts";
import { PostList } from "./post-list";

vi.mock("@/actions/posts", () => ({ likeAction: vi.fn(), changePostAction: vi.fn() }));

const post = {
  id: "00000000-0000-4000-8000-000000000001",
  userId: "00000000-0000-4000-8000-000000000002",
  createdAt: "2026-01-02T12:00:00Z",
  photoUrl: "https://example.org/foto.png",
  description: "Foto de teste",
};

it("exibe somente a ação neutra no feed até a API informar a curtida", async () => {
  const user = userEvent.setup();
  vi.mocked(likeAction).mockResolvedValueOnce({ status: "success", result: { liked: true, likesCount: 3 } });
  render(<PostList posts={[post]} />);
  const button = screen.getByRole("button", { name: "Curtir ou descurtir" });
  expect(button).not.toHaveAttribute("aria-pressed");
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(screen.getAllByRole("img")).toHaveLength(1);
  await user.click(button);
  expect(await screen.findByRole("button", { name: "Descurtir · 3", pressed: true })).toBeVisible();
  expect(likeAction).toHaveBeenCalledWith(post.id);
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

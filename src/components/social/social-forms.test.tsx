import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { imageSchema } from "@/schemas/image";
import { CreatePost, EditProfile } from "./social-forms";

const file = (type: string, size = 1) => new File([new Uint8Array(size)], "teste", { type });

describe("Imagens locais", () => {
  it("limita a seleção a PNG, JPEG e WebP não vazios até 5 MB", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp"]) {
      expect(imageSchema.safeParse(file(type)).success).toBe(true);
    }
    const limit = 5 * 1024 * 1024;
    expect(imageSchema.safeParse(file("image/jpeg", limit)).success).toBe(true);
    expect(imageSchema.safeParse(file("image/jpeg", limit + 1)).success).toBe(false);
    expect(imageSchema.safeParse(file("image/gif")).success).toBe(false);
    expect(imageSchema.safeParse(file("image/png", 0)).success).toBe(false);
  });
});

describe("Formulários locais", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("destaca o arraste de arquivos e restaura a orientação ao sair ou soltar", async () => {
    vi.stubGlobal("Image", class { async decode() {} });
    render(<CreatePost demo={{ onCreate: vi.fn(), onCancel: vi.fn() }} />);
    const input = screen.getByLabelText("Imagem da publicação");
    const drag = { dataTransfer: { types: ["Files"], files: [file("image/png")] } };
    fireEvent.dragEnter(input, { dataTransfer: { types: ["text/plain"] } });
    expect(screen.queryByText("Solte a imagem aqui")).toBeNull();
    fireEvent.dragEnter(input, drag);
    expect(screen.getByText("Solte a imagem aqui")).toBeVisible();
    fireEvent.dragLeave(input);
    expect(screen.getByText("Selecione ou arraste uma imagem")).toBeVisible();
    fireEvent.dragOver(input, drag);
    expect(screen.getByText("Solte a imagem aqui")).toBeVisible();
    fireEvent.drop(input, drag);
    expect(screen.queryByText("Solte a imagem aqui")).toBeNull();
    expect(await screen.findByAltText("Prévia da imagem")).toBeVisible();
  });

  it("exige legenda e imagem e bloqueia uma troca inválida até descarte explícito", async () => {
    const user = userEvent.setup();
    const create = vi.fn();
    // jsdom não decodifica imagens. Simulamos apenas a decodificação.
    vi.stubGlobal("Image", class { decode = vi.fn().mockResolvedValue(undefined); });
    render(<CreatePost demo={{ onCreate: create, onCancel: vi.fn() }} />);
    const submit = screen.getByRole("button", { name: "Publicar" });
    await user.click(submit);
    expect(await screen.findByText("Escreva uma legenda.")).toBeVisible();
    expect(screen.getByText("Selecione uma imagem.")).toBeVisible();
    expect(create).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Legenda"), " Teste ");
    const input = screen.getByLabelText("Imagem da publicação");
    await user.upload(input, file("image/png"));
    expect(await screen.findByAltText("Prévia da imagem")).toBeVisible();
    fireEvent.drop(input, { dataTransfer: { files: [file("image/gif")] } });
    expect(submit).toBeDisabled();
    await user.click(screen.getByText("Descartar seleção"));
    fireEvent.drop(input, { dataTransfer: { files: [file("image/webp")] } });
    await screen.findByText("Substituir imagem");
    await vi.waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);
    expect(create).toHaveBeenCalledWith(expect.stringMatching(/^data:image\/webp/), "Teste");
  });

  it("preserva o perfil original e permite remover a foto ao aplicar alterações", async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    const profile = { id: "1", name: "Ana", username: "ana", avatar: "/teste.png", bio: "" };
    render(<EditProfile profile={profile} onSave={save} onCancel={vi.fn()} />);
    await user.click(screen.getByText("Remover imagem"));
    await user.clear(screen.getByLabelText("Nome"));
    await user.click(screen.getByText("Aplicar alterações"));
    expect(save).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Nome"), "Ana Silva");
    await user.click(screen.getByText("Aplicar alterações"));
    expect(save).toHaveBeenCalledWith({ ...profile, name: "Ana Silva", avatar: null });
    expect(profile.avatar).toBe("/teste.png");
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UpdatePhotoForm } from "@/components/profile/profile-forms";
import { CreatePost } from "./social-forms";

// Somente as actions e a decodificação de imagem ausente no jsdom são simuladas.
const { publicar, alterar } = vi.hoisted(() => ({ publicar: vi.fn(), alterar: vi.fn() }));
vi.mock("@/actions/posts", () => ({ publishAction: publicar }));
vi.mock("@/actions/profile", () => ({ updatePhotoAction: alterar, updateNameAction: vi.fn() }));

const erro = { status: "error", message: "Falha de envio. Tente novamente." };

describe("Envio de imagens nos formulários de publicação e perfil", () => {
  beforeEach(() => {
    vi.stubGlobal("Image", class { decode = vi.fn().mockResolvedValue(undefined); });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  it("envia o arquivo selecionado com a legenda e preserva ambos na falha", async () => {
    const user = userEvent.setup();
    const foto = new File(["mock"], "foto.png", { type: "image/png" });
    publicar.mockResolvedValue(erro);
    render(<CreatePost />);
    await user.upload(screen.getByLabelText("Imagem da publicação"), foto);
    const previa = (await screen.findByAltText("Prévia da imagem")).getAttribute("src");
    const legenda = screen.getByLabelText("Legenda (opcional)");
    await user.type(legenda, "Teste de publicação");
    const enviar = screen.getByRole("button", { name: "Publicar" });
    await user.click(enviar);
    expect(await screen.findByRole("alert")).toHaveTextContent(erro.message);
    expect(legenda).toHaveValue("Teste de publicação");
    expect(screen.getByAltText("Prévia da imagem")).toHaveAttribute("src", previa);
    expect(enviar).toBeEnabled();
    await user.click(enviar);
    expect(publicar).toHaveBeenCalledTimes(2);
    for (const [, dados] of publicar.mock.calls) {
      expect(dados.getAll("foto")).toHaveLength(1);
      expect(dados.get("foto")).toBe(foto);
      expect(dados.get("descricao")).toBe("Teste de publicação");
    }
  });

  it("envia a foto arrastada, bloqueia trocas durante o envio e permite repetir após falha", async () => {
    const user = userEvent.setup();
    const foto = new File(["mock"], "perfil.webp", { type: "image/webp" });
    let falhar!: () => void;
    alterar.mockReturnValueOnce(new Promise(resolve => { falhar = () => resolve(erro); }))
      .mockResolvedValueOnce({ status: "success", message: "Foto atualizada." });
    render(<UpdatePhotoForm />);
    const enviar = screen.getByRole("button", { name: "Alterar foto" });
    expect(enviar).toBeDisabled();
    fireEvent.drop(screen.getByText("Selecione ou arraste uma imagem"), { dataTransfer: { files: [foto] } });
    const previa = (await screen.findByAltText("Prévia da imagem")).getAttribute("src");
    await user.click(enviar);
    expect(enviar).toBeDisabled();
    expect(enviar).toHaveTextContent("Salvando...");
    const leitura = vi.spyOn(FileReader.prototype, "readAsDataURL");
    const outra = new File(["outra"], "outra.png", { type: "image/png" });
    fireEvent.drop(screen.getByText("Substituir imagem"), { dataTransfer: { files: [outra] } });
    expect(leitura).not.toHaveBeenCalled();
    await user.click(enviar);
    expect(alterar).toHaveBeenCalledTimes(1);
    falhar();
    expect(await screen.findByRole("alert")).toHaveTextContent(erro.message);
    expect(screen.getByAltText("Prévia da imagem")).toHaveAttribute("src", previa);
    expect(enviar).toBeEnabled();
    await user.click(enviar);
    expect(await screen.findByText("Foto atualizada.")).toBeVisible();
    expect(alterar).toHaveBeenCalledTimes(2);
    for (const [, dados] of alterar.mock.calls) {
      expect(dados.getAll("foto")).toHaveLength(1);
      expect(dados.get("foto")).toBe(foto);
    }
    expect(screen.queryByAltText("Prévia da imagem")).not.toBeInTheDocument();
    expect(enviar).toBeDisabled();
  });
});

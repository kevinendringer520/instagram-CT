// @vitest-environment node
import { createServer } from "node:http";
import { buffer } from "node:stream/consumers";
import sharp from "sharp";
import { afterEach, describe, expect, it, vi } from "vitest";
import { validatePhoto } from "@/lib/validate-photo";
import { createPost } from "./post.service";
import { updatePhoto } from "./user.service";

// A sessão e o destino são sintéticos. O Axios serializa e envia o corpo real.
const local = vi.hoisted(() => ({ API_URL: "" }));
vi.mock("@/lib/env", () => ({ getEnv: () => local }));
vi.mock("@/lib/session", () => ({ getToken: async () => "sessao-sintetica" }));

const limite = 5 * 1024 * 1024;
const id = "12345678-1234-4012-9012-123456789abc";

async function imagem(tamanho: number) {
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: "green" } })
    .png().toBuffer();
  // Completa o tamanho após o fim do PNG sem aumentar a resolução.
  const foto = new File([new Uint8Array(png), new Uint8Array(tamanho - png.length)],
    "teste.png", { type: "image/png" });
  const formulario = new FormData();
  formulario.set("foto", foto);
  return validatePhoto(formulario);
}

describe("Transporte multipart para um servidor HTTP local", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("recusa um byte acima de 5 MiB na validação anterior ao transporte", async () => {
    expect(await imagem(limite + 1)).toMatch(/5 MB/);
  });

  it.each([
    ["POST", "/post", "Descrição sintética"],
    ["PATCH", "/user", null],
  ] as const)("preserva os bytes de 5 MiB em %s %s", async (metodo, rota, descricao) => {
    vi.stubEnv("NO_PROXY", "127.0.0.1");
    const foto = await imagem(limite);
    if (typeof foto === "string") throw new Error(foto);
    const receber = vi.fn();
    const servidor = createServer(async (req, res) => {
      receber(req.method, req.url, req.headers.authorization === "Bearer sessao-sintetica",
        req.headers["content-type"], await buffer(req));
      if (rota === "/post") res.writeHead(201, { "Content-Type": "application/json" }).end(JSON.stringify({ id }));
      else res.writeHead(204).end();
    });
    await new Promise<void>((resolve, reject) => {
      servidor.once("error", reject);
      servidor.listen(0, "127.0.0.1", resolve);
    });
    try {
      const endereco = servidor.address();
      if (!endereco || typeof endereco === "string") throw new Error("Servidor local indisponível");
      local.API_URL = `http://127.0.0.1:${endereco.port}`;
      if (descricao) expect(await createPost(foto, descricao)).toBe(id);
      else await updatePhoto(foto);

      expect(receber).toHaveBeenCalledTimes(1);
      const [method, path, autenticado, tipo, corpo] = receber.mock.calls[0];
      expect([method, path, autenticado]).toEqual([metodo, rota, true]);
      expect(tipo).toMatch(/^multipart\/form-data; boundary=/);
      expect(corpo.length).toBeGreaterThan(limite);
      const dados = await new Response(corpo, { headers: { "Content-Type": tipo } }).formData();
      expect([...dados.keys()].sort()).toEqual(descricao ? ["descricao", "foto"] : ["foto"]);
      expect(dados.get("descricao")).toBe(descricao);
      const recebida = dados.get("foto");
      if (!(recebida instanceof File)) throw new Error("Foto ausente");
      expect(recebida.name).toBe(foto.name);
      expect(recebida.type).toBe(foto.type);
      expect(Buffer.from(await recebida.arrayBuffer()).equals(Buffer.from(await foto.arrayBuffer()))).toBe(true);
    } finally {
      await new Promise<void>(resolve => servidor.close(() => resolve()));
    }
  });
});

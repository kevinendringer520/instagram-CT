// @vitest-environment node
import { createServer } from "node:http";
import { buffer } from "node:stream/consumers";
import { expect, it, vi } from "vitest";
import { likeAction } from "./posts";

// A action, o serviço e o Axios são reais. Sessão e API são locais e sintéticas.
const local = vi.hoisted(() => ({ API_URL: "" }));
vi.mock("@/lib/env", () => ({ getEnv: () => local }));
vi.mock("@/lib/session", () => ({ getToken: async () => "sessao-sintetica" }));

it("envia uma requisição autenticada sem corpo por clique e usa a confirmação do servidor", async () => {
  const id = "12345678-1234-4012-9012-123456789abc";
  const received = vi.fn();
  let liked = false;
  const server = createServer(async (req, res) => {
    received(req.method, req.url, req.headers.authorization === "Bearer sessao-sintetica",
      req.headers["content-type"], (await buffer(req)).length);
    liked = !liked;
    res.writeHead(200, { "Content-Type": "application/json" })
      .end(JSON.stringify({ liked, likesCount: liked ? 2 : 1 }));
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Servidor de teste indisponível");
    vi.stubEnv("NO_PROXY", "127.0.0.1");
    local.API_URL = `http://127.0.0.1:${address.port}`;
    expect(await likeAction(id)).toEqual({ status: "success", result: { liked: true, likesCount: 2 } });
    expect(await likeAction(id)).toEqual({ status: "success", result: { liked: false, likesCount: 1 } });
    const request = ["POST", `/posts/${id}/like`, true, undefined, 0];
    expect(received.mock.calls).toEqual([request, request]);
  } finally {
    vi.unstubAllEnvs();
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
});

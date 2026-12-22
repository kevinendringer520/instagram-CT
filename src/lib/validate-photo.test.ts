// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { validatePhoto } from "./validate-photo";

describe("validatePhoto", () => {
  it.each(["png", "jpeg", "webp"] as const)("preserva o arquivo %s original", async format => {
    const bytes = await sharp({ create: { width: 3, height: 2, channels: 3, background: "green" } })
      .toFormat(format).toBuffer();
    const file = new File([new Uint8Array(bytes)], "imagem", { type: "image/" + format });
    const body = new FormData();
    body.set("foto", file);
    expect(await validatePhoto(body)).toBe(file);
  });

  it("recusa ausência, texto, duplicidade, assinatura falsa e truncamento", async () => {
    const body = new FormData();
    expect(await validatePhoto(body)).toBeTypeOf("string");
    body.set("foto", "texto");
    expect(await validatePhoto(body)).toBeTypeOf("string");
    const invalid = new File(["texto"], "a.jpg", { type: "image/jpeg" });
    body.append("foto", invalid);
    expect(await validatePhoto(body)).toBeTypeOf("string");
    body.set("foto", invalid);
    expect(await validatePhoto(body)).toMatch(/corrompida/);
    body.set("foto", new File([new Uint8Array([255, 216, 255])], "b.jpg", { type: "image/jpeg" }));
    expect(await validatePhoto(body)).toMatch(/corrompida/);
  });
});

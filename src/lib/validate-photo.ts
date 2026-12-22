import "server-only";
import sharp from "sharp";
import { imageSchema } from "@/schemas/image";

const invalid = "A imagem é inválida ou está corrompida.";

export async function validatePhoto(formData: FormData): Promise<File | string> {
  const photos = formData.getAll("foto");
  if (photos.length !== 1) return "Selecione uma imagem.";
  const parsed = imageSchema.safeParse(photos[0]);
  if (!parsed.success) return parsed.error.issues[0].message;
  const file = parsed.data;
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const signature = file.type === "image/png"
      ? bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      : file.type === "image/jpeg"
        ? bytes.subarray(0, 3).toString("hex") === "ffd8ff"
        : bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP";
    if (!signature) return invalid;

    // Limites defensivos do Next.js, independentes dos limites da API.
    const image = sharp(bytes, { animated: true, limitInputPixels: 25_000_000, failOn: "warning" });
    const { format, width, height } = await image.metadata();
    if (file.type !== "image/" + format) return invalid;
    if (width > 16384 || height > 16384 || width * height > 25_000_000) {
      return "Reduza a resolução para até 25 megapixels e 16.384 pixels por lado.";
    }
    await image.stats(); // Força a leitura dos pixels sem recodificar o arquivo enviado.
    return file;
  } catch (error) {
    if (error instanceof Error && error.message.includes("pixel limit")) {
      return "Reduza a resolução para até 25 megapixels.";
    }
    return invalid;
  }
}

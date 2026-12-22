import { z } from "zod";

export const imageTypes = ["image/png", "image/jpeg", "image/webp"];
export const imageSchema = z.file({ error: "Selecione uma imagem." })
  .min(1, { error: "O arquivo está vazio." })
  .max(5 * 1024 * 1024, { error: "A imagem deve ter no máximo 5 MB." })
  .mime(imageTypes, { error: "Escolha uma imagem PNG, JPEG ou WebP." });

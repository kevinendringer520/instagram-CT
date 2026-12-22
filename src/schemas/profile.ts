import { z } from "zod";
import { photoUrl, postSchema } from "./post";

export const updateNameSchema = z.object({
  nome: z.string().trim().min(1, { error: "O nome não pode ficar vazio" }),
});

export type UpdateNameInput = z.infer<typeof updateNameSchema>;

export const profileSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  fotoDePerfilUrl: photoUrl.nullable(),
  posts: z.array(postSchema),
});

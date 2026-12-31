import { z } from "zod";

// Contratos do Swagger. As URLs são exibidas pelo navegador, nunca buscadas pelo servidor.
export const photoUrl = z.url({ protocol: /^https?$/ });
export const postSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  description: z.string().nullable(),
  photoUrl,
  createdAt: z.iso.datetime({ offset: true }),
});
export const postsSchema = z.object({ posts: z.array(postSchema) });
export const likeSchema = z.object({ liked: z.boolean(), likesCount: z.int().nonnegative() });
const feedPostSchema = postSchema.extend({
  author: z.object({
    username: z.string().trim().min(1),
    avatarUrl: photoUrl.nullable().catch(null),
  }).nullable().catch(null),
  // A listagem não garante os dados de curtida. Preserve apenas valores válidos.
  liked: likeSchema.shape.liked.optional().catch(undefined),
  likesCount: likeSchema.shape.likesCount.optional().catch(undefined),
});
export const feedPostsSchema = z.object({ posts: z.array(feedPostSchema) });
export const editDescription = z.string().trim().min(1, "Informe a descrição.");
export type Post = z.infer<typeof postSchema>;
export type FeedPost = z.infer<typeof feedPostSchema>;
export type Like = z.infer<typeof likeSchema>;

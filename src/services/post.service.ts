import "server-only";
import { z } from "zod";
import { feedPostsSchema, likeSchema, postsSchema, type FeedPost } from "@/schemas/post";
import { authedRequest, PHOTO_UPLOAD_TIMEOUT_MS } from "./http";

async function list(path: "/posts" | "/my-posts") {
  const response = await authedRequest(api => api.get<unknown>(path));
  if (response.status !== 200) throw new Error("Listagem indisponível.");
  return response.data;
}

export async function listPosts(): Promise<FeedPost[]> {
  return feedPostsSchema.parse(await list("/posts")).posts;
}

export async function listMyPosts() {
  return postsSchema.parse(await list("/my-posts")).posts;
}

export async function createPost(foto: File, descricao: string) {
  const body = new FormData();
  body.set("foto", foto);
  if (descricao.trim()) body.set("descricao", descricao.trim());
  const response = await authedRequest(api => api.post<unknown>("/post", body, { timeout: PHOTO_UPLOAD_TIMEOUT_MS }));
  if (response.status !== 201) throw new Error("Criação não confirmada.");
  return z.object({ id: z.uuid() }).parse(response.data).id;
}

export async function updatePost(id: string, descricao: string) {
  const response = await authedRequest(api => api.patch(`/post/${id}`, { descricao }));
  if (response.status !== 204) throw new Error("Edição não confirmada.");
}

export async function deletePost(id: string) {
  const response = await authedRequest(api => api.delete(`/post/${id}`));
  if (response.status !== 200) throw new Error("Exclusão não confirmada.");
}

export async function toggleLike(id: string) {
  // A rota não recebe corpo. Evita o formulário implícito do Axios em POST.
  const response = await authedRequest(api => api.post<unknown>(`/posts/${id}/like`, undefined, {
    headers: { "Content-Type": false },
  }));
  if (response.status !== 200) throw new Error("Curtida não confirmada.");
  return likeSchema.parse(response.data);
}

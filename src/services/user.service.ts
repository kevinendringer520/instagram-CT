import "server-only";
import { currentUserSchema, profileSchema, type UpdateNameInput } from "@/schemas/profile";
import { authedRequest, PHOTO_UPLOAD_TIMEOUT_MS } from "./http";
import { toUser } from "./mappers";

export async function getCurrentUser() {
  const response = await authedRequest(api => api.get<unknown>("/me"));
  if (response.status !== 200) throw new Error("Usuário atual indisponível.");
  return currentUserSchema.parse(response.data);
}

export async function getProfile(username: string) {
  if (!username.trim() || /^\.{1,2}$/.test(username.trim())) throw new Error("Usuário inválido.");
  const path = "/users/" + encodeURIComponent(username.trim());
  const response = await authedRequest(api => api.get<unknown>(path));
  if (response.status !== 200) throw new Error("Perfil indisponível.");
  return toUser(profileSchema.parse(response.data));
}

/** PATCH /my-name */
export async function updateName({ nome }: UpdateNameInput): Promise<void> {
  const response = await authedRequest(api => api.patch("/my-name", { userName: nome }));
  if (response.status !== 204) throw new Error("Alteração de nome não confirmada.");
}

export async function updatePhoto(foto: File): Promise<void> {
  const body = new FormData();
  body.set("foto", foto);
  const response = await authedRequest(api => api.patch("/user", body, { timeout: PHOTO_UPLOAD_TIMEOUT_MS }));
  if (response.status !== 204) throw new Error("Alteração de foto não confirmada.");
}

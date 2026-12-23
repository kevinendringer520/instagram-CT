"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { getApiErrorStatus, getPhotoUploadError } from "@/lib/errors";
import type { FormState } from "@/lib/form-state";
import { getToken } from "@/lib/session";
import { validatePhoto } from "@/lib/validate-photo";
import { editDescription, type Like } from "@/schemas/post";
import * as posts from "@/services/post.service";

function failure(error: unknown): FormState {
  unstable_rethrow(error);
  const status = getApiErrorStatus(error);
  const messages: Record<number, string> = {
    400: "Confira a imagem e a descrição da publicação.",
    403: "Somente o autor pode alterar esta publicação.",
    404: "Publicação não encontrada.",
    413: "O servidor recusou o tamanho do envio.",
  };
  return { status: "error", message: (status && messages[status]) ||
    "Não foi possível confirmar a operação. Atualize a página antes de tentar novamente." };
}

function refreshPosts() {
  revalidatePath("/feed");
  revalidatePath("/perfil");
}

export async function publishAction(_: FormState, data: FormData): Promise<FormState> {
  if (!(await getToken())) redirect("/logout");
  const descricao = z.string().safeParse(data.get("descricao") ?? "");
  if (!descricao.success) return { status: "error", message: "Descrição inválida." };
  try {
    const foto = await validatePhoto(data);
    if (typeof foto === "string") return { status: "error", message: foto };
    await posts.createPost(foto, descricao.data);
  } catch (error) {
    const message = getPhotoUploadError(error);
    return message ? { status: "error", message } : failure(error);
  }
  refreshPosts();
  redirect("/feed");
}

export async function changePostAction(id: string, _: FormState, data: FormData): Promise<FormState> {
  const command = data.get("command");
  if (!z.uuid().safeParse(id).success || (command !== "edit" && command !== "delete")) {
    return { status: "error", message: "Operação inválida." };
  }
  const description = editDescription.safeParse(data.get("descricao"));
  if (command === "edit" && !description.success) {
    return { status: "error", message: "Informe a descrição." };
  }
  try {
    // Verificação no servidor sem depender de claims de identidade não documentadas.
    const mine = await posts.listMyPosts();
    if (!mine.some(item => item.id === id)) return failureForOwner();
    if (command === "delete") await posts.deletePost(id);
    else if (description.success) await posts.updatePost(id, description.data);
  } catch (error) {
    return failure(error);
  }
  refreshPosts();
  return { status: "success", message: command === "delete" ? "Publicação excluída." : "Descrição atualizada." };
}

function failureForOwner(): FormState {
  return { status: "error", message: "Publicação indisponível para esta conta." };
}

export async function likeAction(id: string): Promise<FormState & { result?: Like }> {
  if (!z.uuid().safeParse(id).success) return { status: "error", message: "Publicação inválida." };
  try {
    return { status: "success", result: await posts.toggleLike(id) };
  } catch (error) {
    unstable_rethrow(error);
    const status = getApiErrorStatus(error);
    return {
      status: "error",
      message: status === 404 ? "Publicação não encontrada."
        : status === 403 ? "O servidor não autorizou a curtida."
        : status ? `Não foi possível confirmar a curtida (HTTP ${status}).`
        : "Não foi possível confirmar se a curtida foi alterada.",
    };
  }
}

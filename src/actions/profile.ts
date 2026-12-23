"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { getApiErrorStatus, getPhotoUploadError } from "@/lib/errors";
import { type FormState, validationErrorState } from "@/lib/form-state";
import { updateNameSchema } from "@/schemas/profile";
import { getToken } from "@/lib/session";
import { validatePhoto } from "@/lib/validate-photo";
import * as userService from "@/services/user.service";

export async function updateNameAction(
  _prev: FormState<"nome">,
  formData: FormData,
): Promise<FormState<"nome">> {
  const name = formData.get("nome");
  const values = { nome: typeof name === "string" ? name : "" };
  const parsed = updateNameSchema.safeParse(values);
  if (!parsed.success) return validationErrorState(parsed.error, values);

  try {
    await userService.updateName(parsed.data);
  } catch (error) {
    unstable_rethrow(error);
    return {
      status: "error",
      message: getApiErrorStatus(error) === 400 ? "Nome de usuário inválido." : "Não foi possível alterar o nome.",
      values,
    };
  }

  revalidatePath("/perfil");
  revalidatePath("/feed");
  return { status: "success", message: "Nome atualizado!" };
}

export async function updatePhotoAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await getToken())) redirect("/logout");
  try {
    const foto = await validatePhoto(formData);
    if (typeof foto === "string") return { status: "error", message: foto };
    await userService.updatePhoto(foto);
  } catch (error) {
    unstable_rethrow(error);
    const message = getPhotoUploadError(error);
    if (message) return { status: "error", message };
    const status = getApiErrorStatus(error);
    return {
      status: "error",
      message: status === 400 ? "Foto ausente ou inválida."
        : status === 409 ? "Conflito ao atualizar a foto. Recarregue o perfil."
        : status === 413 ? "O servidor recusou o tamanho da foto."
        : "Não foi possível alterar a foto.",
    };
  }

  revalidatePath("/perfil");
  revalidatePath("/feed");
  return { status: "success", message: "Foto atualizada!" };
}

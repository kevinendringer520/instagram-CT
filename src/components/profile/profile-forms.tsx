"use client";

import { useActionState } from "react";
import { PiPencilSimple } from "react-icons/pi";
import { ImagePicker, useLocalImage } from "@/components/social/image-picker";
import { updateNameAction, updatePhotoAction } from "@/actions/profile";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

export function UpdatePhotoForm() {
  const image = useLocalImage();
  const [state, formAction, pending] = useActionState(async (prev: typeof initialFormState, data: FormData) => {
    if (image.file && !image.blocked) data.set("foto", image.file);
    const result = await updatePhotoAction(prev, data);
    if (result.status === "success") image.reset(null);
    return result;
  }, initialFormState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <fieldset className="min-w-0" disabled={pending}>
        <legend className="mb-2 font-semibold">Foto de perfil</legend>
        <ImagePicker profile image={image} />
      </fieldset>
      <FormMessage state={state} />
      <SubmitButton disabled={image.blocked || !image.file || pending} variant="secondary" pendingLabel="Salvando..." className="self-end">
        Alterar foto
      </SubmitButton>
    </form>
  );
}

export function UpdateNameForm() {
  const [state, formAction] = useActionState(updateNameAction, initialFormState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <Field
        label="Novo nome de usuário"
        name="nome"
        autoComplete="username"
        icon={<PiPencilSimple />}
        defaultValue={state.values?.nome}
        errors={state.fieldErrors?.nome}
      />
      <FormMessage state={state} />
      <SubmitButton variant="secondary" pendingLabel="Salvando..." className="self-end">
        Alterar nome
      </SubmitButton>
    </form>
  );
}

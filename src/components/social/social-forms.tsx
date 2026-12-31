"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { publishAction } from "@/actions/posts";
import { cn } from "@/lib/cn";
import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Username } from "@/components/ui/username";
import type { SocialProfile } from "@/types/social";
import { ImagePicker, useLocalImage } from "./image-picker";

const formStyle = "mx-auto flex w-full flex-col gap-5 rounded-3xl bg-white p-4 text-[#00393b] sm:p-8";

function FormFooter({ label, blocked, onCancel }: {
  label: string;
  blocked: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
      <Button type="submit" disabled={blocked}>{label}</Button>
    </div>
  );
}

type DemoCreation = {
  onCreate: (image: string, caption: string) => void;
  onCancel: () => void;
};

export function CreatePost({ demo }: { demo?: DemoCreation }) {
  const image = useLocalImage();
  const [caption, setCaption] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [state, submit, pending] = useActionState(async (prev: typeof initialFormState, data: FormData) => {
    setSubmitted(true);
    if (!image.file || image.blocked || !image.value) return initialFormState;
    if (demo) {
      if (caption.trim()) demo.onCreate(image.value, caption.trim());
      return initialFormState;
    }
    data.set("foto", image.file);
    return publishAction(prev, data);
  }, initialFormState);
  return (
    <form className={cn(formStyle, demo ? "lg:grid lg:grid-cols-2 lg:items-start" : "max-w-xl")} noValidate action={submit}>
      <h1 className="col-span-full text-2xl font-bold">Nova publicação</h1>
      <fieldset disabled={pending} className="row-span-2 min-w-0"><ImagePicker image={image} missing={submitted} /></fieldset>
      <Field
        multiline required={!!demo} label={demo ? "Legenda" : "Legenda (opcional)"} name="descricao" value={caption}
        placeholder="O que você quer compartilhar?"
        onChange={(event) => setCaption(event.target.value)}
        errors={demo && submitted && !caption.trim() ? ["Escreva uma legenda."] : undefined}
      />
      {demo ? <FormFooter label="Publicar" blocked={image.blocked || pending} onCancel={demo.onCancel} /> : (
        <>
          <FormMessage state={state} />
          <div className="flex flex-wrap items-center justify-end gap-4">
            <Link href="/feed" className="py-3 underline">Cancelar</Link>
            <SubmitButton disabled={image.blocked || pending} pendingLabel="Publicando…">Publicar</SubmitButton>
          </div>
        </>
      )}
    </form>
  );
}

export function EditProfile({ profile, onSave, onCancel }: {
  profile: SocialProfile;
  onSave: (profile: SocialProfile) => void;
  onCancel: () => void;
}) {
  const image = useLocalImage(profile.avatar);
  const [username, setUsername] = useState(profile.username);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [submitted, setSubmitted] = useState(false);
  const invalidUsername = !username.trim() || username.trim().length > 15;
  return (
    <form className={cn(formStyle, "max-w-xl")} noValidate onSubmit={(event) => {
      event.preventDefault();
      setSubmitted(true);
      if (image.blocked || !name.trim() || invalidUsername) return;
      onSave({ ...profile, name: name.trim(), username: username.trim(), bio: bio.trim(), avatar: image.value });
    }}>
      <h1 className="text-2xl font-bold">Editar perfil</h1>
      <ImagePicker profile image={image} />
      <Field
        required label="Nome" name="name" value={name}
        onChange={(event) => setName(event.target.value)}
        errors={submitted && !name.trim() ? ["Informe seu nome."] : undefined}
      />
      <Field
        required label="Nome de usuário" name="username" value={username} maxLength={15}
        onChange={(event) => setUsername(event.target.value)}
        errors={submitted && invalidUsername ? ["Informe um usuário com até 15 caracteres."] : undefined}
      />
      <Field multiline label="Biografia" name="bio" value={bio} onChange={event => setBio(event.target.value)} />
      <section aria-label="Prévia do perfil" className="rounded-2xl bg-teal-50 p-4">
        <h2 className="mb-2 text-sm font-bold">Prévia do perfil</h2>
        <strong>{name}</strong> <Username value={username} />
        <p className="whitespace-pre-wrap">{bio}</p>
      </section>
      <p className="text-sm">Demonstração local. As alterações serão perdidas ao recarregar a página.</p>
      <FormFooter label="Aplicar alterações" blocked={image.blocked} onCancel={onCancel} />
    </form>
  );
}

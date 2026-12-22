"use client";

import { useActionState, useState } from "react";
import { PiHeart, PiHeartFill } from "react-icons/pi";
import { changePostAction, likeAction } from "@/actions/posts";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { initialFormState } from "@/lib/form-state";
import type { Post } from "@/schemas/post";

function PostControls({ post, own }: { post: Post; own: boolean }) {
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const [like, toggle, liking] = useActionState(async () => likeAction(post.id), null);
  const [state, submit, saving] = useActionState(async (prev: typeof initialFormState, data: FormData) => {
    const result = await changePostAction(post.id, prev, data);
    if (result.status === "success") setMode(null);
    return result;
  }, initialFormState);
  const result = like?.result;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <form action={toggle}>
          <SubmitButton variant="ghost" pendingLabel="Aguarde…" disabled={liking || saving}
            aria-pressed={result?.liked}>
            {result && (result.liked ? <PiHeartFill className="text-rose-600" /> : <PiHeart />)}
            {result ? (result.liked ? "Descurtir" : "Curtir") + " · " + result.likesCount : "Curtir ou descurtir"}
          </SubmitButton>
        </form>
        {own && !mode && <>
          <Button variant="ghost" disabled={liking} onClick={() => setMode("edit")}>Editar</Button>
          <Button variant="ghost" disabled={liking} onClick={() => setMode("delete")}>Excluir</Button>
        </>}
      </div>
      {like && <FormMessage state={like} />}
      {mode && (
        <form action={submit} className="grid gap-3">
          <input type="hidden" name="command" value={mode} />
          {mode === "edit" ? (
            <label>Descrição
              <textarea required name="descricao" className="mt-1 block w-full rounded-xl border p-3"
                defaultValue={post.description ?? ""} />
            </label>
          ) : <p>Excluir esta publicação? Essa ação não pode ser desfeita.</p>}
          <div className="flex flex-wrap gap-2">
            <SubmitButton disabled={saving || liking} pendingLabel="Aguarde…" variant={mode === "edit" ? "primary" : "danger"}>
              {mode === "edit" ? "Salvar descrição" : "Confirmar exclusão"}
            </SubmitButton>
            <Button variant="ghost" disabled={saving} onClick={() => setMode(null)}>Cancelar</Button>
          </div>
        </form>
      )}
      <FormMessage state={state} />
    </>
  );
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo",
});

export function PostList({ posts, own = false }: { posts: Post[]; own?: boolean }) {
  if (!posts.length) return <p>Nenhuma publicação encontrada.</p>;
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      {posts.map(post => (
        <article key={post.id} className="grid min-w-0 gap-3 rounded-2xl border border-slate-200 p-3 wrap-anywhere sm:p-5">
          <time dateTime={post.createdAt} className="text-sm text-slate-600">{dateFormat.format(new Date(post.createdAt))}</time>
          {/* URLs públicas do backend, sem proxy de imagens ou domínio presumido. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.photoUrl} alt={post.description || "Foto da publicação"} loading="lazy"
            referrerPolicy="no-referrer" className="max-h-[75dvh] w-full rounded-xl object-contain" />
          {post.description && <p className="whitespace-pre-wrap">{post.description}</p>}
          <PostControls post={post} own={own} />
        </article>
      ))}
    </div>
  );
}

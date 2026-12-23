"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { PiHeart, PiHeartFill, PiUserCircle } from "react-icons/pi";
import { changePostAction, likeAction } from "@/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { initialFormState } from "@/lib/form-state";
import type { Post } from "@/schemas/post";
import { useKnownAuthors, type Author } from "./known-authors";

function AuthorHeader({ author, isCurrent }: { author?: Author; isCurrent: boolean }) {
  if (!author) {
    return (
      <header className="flex items-center gap-3 text-slate-600">
        <PiUserCircle aria-hidden="true" className="size-10 shrink-0" />
        Autor indisponível
      </header>
    );
  }
  const query = new URLSearchParams({ usuario: author.name, autorId: author.id });
  return (
    <header>
      <Link href={isCurrent ? "/perfil" : `/perfil?${query}`} prefetch={false} aria-label={`Abrir perfil de @${author.name}`}
        className="flex min-h-11 w-fit max-w-full items-center gap-3 rounded-lg font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
        <Avatar name={author.name} src={author.avatarUrl} />
        <span className="min-w-0 wrap-anywhere">@{author.name}</span>
      </Link>
    </header>
  );
}

function PostControls({ post, own }: { post: Post; own: boolean }) {
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const [like, setLike] = useState<Awaited<ReturnType<typeof likeAction>> | null>(null);
  const [liking, startLike] = useTransition();
  const [state, submit, saving] = useActionState(async (prev: typeof initialFormState, data: FormData) => {
    const result = await changePostAction(post.id, prev, data);
    if (result.status === "success") setMode(null);
    return result;
  }, initialFormState);
  const result = like?.result;

  function toggleLike() {
    if (liking || saving) return;
    startLike(async () => {
      try {
        const next = await likeAction(post.id);
        setLike(next.status === "error" ? { ...next, result } : next);
      } catch (error) {
        unstable_rethrow(error);
        setLike({ status: "error", message: "Não foi possível confirmar a curtida.", result });
      }
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="ghost" onClick={toggleLike} disabled={liking || saving}
          aria-busy={liking} aria-pressed={result?.liked}>
          {result?.liked ? <PiHeartFill aria-hidden="true" className="text-rose-600" /> : <PiHeart aria-hidden="true" />}
          {liking ? "Aguarde…" : result?.liked ? "Descurtir" : "Curtir"}
          {!liking && result && ` · ${result.likesCount}`}
        </Button>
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

type PostListProps = { posts: Post[]; own?: boolean; feedAuthor?: Author | null };

export function PostList({ posts, own = false, feedAuthor }: PostListProps) {
  const authors = useKnownAuthors();
  if (!posts.length) return <p>Nenhuma publicação encontrada.</p>;
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      {posts.map(post => (
        <article key={post.id} className="grid min-w-0 gap-3 rounded-2xl border border-slate-200 p-3 wrap-anywhere sm:p-5">
          {feedAuthor !== undefined && (
            <AuthorHeader
              author={feedAuthor?.id === post.userId ? feedAuthor : authors.get(post.userId)}
              isCurrent={feedAuthor?.id === post.userId}
            />
          )}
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

"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { PiHeart, PiHeartFill, PiUserCircle } from "react-icons/pi";
import { changePostAction, likeAction } from "@/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { Username } from "@/components/ui/username";
import { initialFormState } from "@/lib/form-state";
import type { FeedPost, Post } from "@/schemas/post";

function AuthorHeader({ post, isCurrent }: { post: FeedPost; isCurrent: boolean }) {
  const { author } = post;
  if (!author) {
    return (
      <header className="flex items-center gap-3 text-slate-600">
        <PiUserCircle aria-hidden="true" className="size-10 shrink-0" />
        Autor indisponível
      </header>
    );
  }
  const query = new URLSearchParams({ usuario: author.username, autorId: post.userId });
  return (
    <header>
      <Link href={isCurrent ? "/perfil" : `/perfil?${query}`} prefetch={false} aria-label={`Abrir perfil de @${author.username}`}
        className="flex min-h-11 w-fit max-w-full items-center gap-3 rounded-lg font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
        <Avatar name={author.username} src={author.avatarUrl} />
        <Username value={author.username} className="min-w-0" />
      </Link>
    </header>
  );
}

function PostControls({ post, own, like, liking, onToggleLike }: {
  post: Post;
  own: boolean;
  like: Awaited<ReturnType<typeof likeAction>> | null;
  liking: boolean;
  onToggleLike: () => void;
}) {
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const [state, submit, saving] = useActionState(async (prev: typeof initialFormState, data: FormData) => {
    const result = await changePostAction(post.id, prev, data);
    if (result.status === "success") setMode(null);
    return result;
  }, initialFormState);
  const result = like?.result;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="ghost" onClick={onToggleLike} disabled={liking || saving}
          aria-busy={liking} aria-pressed={result?.liked}>
          {result?.liked
            ? <PiHeartFill key="liked" aria-hidden="true" className="heart-pop text-rose-600" />
            : <PiHeart key="unliked" aria-hidden="true" className={liking ? "" : "heart-ready"} />}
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
        <form action={submit} className="post-edit-form grid gap-3">
          <input type="hidden" name="command" value={mode} />
          {mode === "edit" ? (
            <label>Descrição
              <textarea required name="descricao" className="mt-1 block w-full resize-none rounded-xl border border-slate-300 p-3 outline-none focus:border-ct-orange/60"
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

function PostCard({ post, own, currentUserId }: {
  post: Post | FeedPost;
  own: boolean;
  currentUserId?: string | null;
}) {
  const [like, setLike] = useState<Awaited<ReturnType<typeof likeAction>> | null>(null);
  const [liking, startLike] = useTransition();
  const pendingRef = useRef(false);
  const result = like?.result;

  function toggleLike(fromImage = false) {
    if (pendingRef.current || liking || (fromImage && result?.liked)) return;
    pendingRef.current = true;
    startLike(async () => {
      try {
        const next = await likeAction(post.id);
        setLike(next.status === "error" ? { ...next, result } : next);
      } catch (error) {
        unstable_rethrow(error);
        setLike({ status: "error", message: "Não foi possível confirmar a curtida.", result });
      } finally {
        pendingRef.current = false;
      }
    });
  }

  return (
    <article className="post-card grid min-w-0 gap-3 rounded-2xl border border-slate-200 p-3 wrap-anywhere sm:p-5">
      {"author" in post && (
        <AuthorHeader post={post} isCurrent={currentUserId === post.userId} />
      )}
      <time dateTime={post.createdAt} className="text-sm text-slate-600">{dateFormat.format(new Date(post.createdAt))}</time>
      <div className="post-photo-frame overflow-hidden rounded-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.photoUrl} alt={post.description || "Foto da publicação"} loading="lazy"
          referrerPolicy="no-referrer" onDoubleClick={() => toggleLike(true)}
          title="Clique duas vezes para curtir"
          className="post-photo max-h-[75dvh] w-full cursor-pointer rounded-xl object-contain" />
      </div>
      {post.description && <p className="whitespace-pre-wrap">{post.description}</p>}
      <PostControls post={post} own={own} like={like} liking={liking} onToggleLike={() => toggleLike()} />
    </article>
  );
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo",
});

type PostListProps = { posts: (Post | FeedPost)[]; own?: boolean; currentUserId?: string | null };

export function PostList({ posts, own = false, currentUserId }: PostListProps) {
  if (!posts.length) return <p>Nenhuma publicação encontrada.</p>;
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      {posts.map(post => <PostCard key={post.id} post={post} own={own} currentUserId={currentUserId} />)}
    </div>
  );
}

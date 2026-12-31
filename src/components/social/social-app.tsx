"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PiArrowLeft, PiChatCircle, PiHeart, PiHeartFill, PiHouse, PiMagnifyingGlass, PiPaperPlaneTilt, PiPlusSquare, PiUserCircle } from "react-icons/pi";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Username } from "@/components/ui/username";
import { cn } from "@/lib/cn";
import { mockPosts, mockProfiles } from "@/mocks/social";
import type { SocialPost, SocialProfile } from "@/types/social";
import { CreatePost, EditProfile } from "./social-forms";
import { Caption } from "./caption";
import "./social.css";

const destinations = [
  ["feed", "Feed", PiHouse],
  ["buscar", "Buscar", PiMagnifyingGlass],
  ["criar", "Criar publicação", PiPlusSquare],
  ["perfil/eu", "Meu perfil", PiUserCircle],
] as const;

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

function Person({ profile }: { profile: SocialProfile }) {
  return (
    <a href={"#perfil/" + profile.id} className="flex min-h-11 min-w-0 items-center gap-3">
      <Avatar name={profile.name} src={profile.avatar} />
      <span className="min-w-0">
        <strong className="block">{profile.name}</strong>
        <span className="block text-sm text-slate-600"><Username value={profile.username} /></span>
      </span>
    </a>
  );
}

function Directory({ profiles, search = false }: { profiles: SocialProfile[]; search?: boolean }) {
  const [query, setQuery] = useState("");
  const term = query.trim().replace(/^@/, "").toLowerCase();
  const results = profiles.filter(p => (p.name + " " + p.username).toLowerCase().includes(term));
  return (
    <section className="social-panel grid gap-5 p-5">
      {search ? (
        <input className="min-h-12 w-full rounded-xl border border-slate-400 px-3" aria-label="Buscar usuários"
          type="search" placeholder="Nome ou @usuário" value={query} onChange={e => setQuery(e.target.value)} />
      ) : <h2 className="text-lg font-extrabold">Na comunidade</h2>}
      {results.map(profile => <Person key={profile.id} profile={profile} />)}
      {!results.length && <p role="status">Nenhum usuário encontrado.</p>}
    </section>
  );
}

function Publication({ post, profiles, detail, update, onComment }: {
  post: SocialPost;
  profiles: SocialProfile[];
  detail: boolean;
  update: (post: SocialPost) => void;
  onComment?: () => void;
}) {
  const [text, setText] = useState("");
  const author = profiles.find(p => p.id === post.author);
  if (!author) return null;
  const href = "#post/" + post.id;
  return (
    <article className="social-panel">
      <header className="flex items-center justify-between gap-2 px-4 py-3">
        <Person profile={author} />
        <span className="shrink-0 text-xs text-slate-600">{post.time}</span>
      </header>
      <a href={href} aria-label={"Ver publicação de " + author.username} className="block bg-slate-100">
        <Image unoptimized src={post.image} alt={post.caption} width={960} height={680}
          className="h-auto max-h-[75dvh] w-full object-contain" />
      </a>
      <div className="px-4 pt-1 pb-4">
        <div className="mb-1 flex flex-wrap items-center gap-x-6 sm:gap-x-8">
          <button type="button" aria-label="Curtir" aria-pressed={post.liked}
            onClick={() => update({ ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) })}>
            {post.liked ? <PiHeartFill className="text-rose-600" /> : <PiHeart />} {post.likes}
          </button>
          <button type="button" aria-label="Comentar" onClick={() => {
            if (detail) document.getElementById("comment")?.focus();
            else onComment?.();
          }}><PiChatCircle /> {post.comments.length}</button>
        </div>
        <p className="whitespace-pre-wrap text-pretty"><a className="font-extrabold" href={"#perfil/" + author.id}><Username value={author.username} /></a>{" "}<Caption text={post.caption} /></p>
        {detail && (
          <section className="mt-5 grid gap-3 border-t border-slate-200 pt-4">
            <h2 className="font-bold">Comentários</h2>
            {!post.comments.length && <p>Seja a primeira pessoa a comentar.</p>}
            {post.comments.map((comment, index) => (
              <div key={index}>
                <a className="font-bold" href={"#perfil/" + comment.author}>
                  <Username value={profiles.find(p => p.id === comment.author)?.username} />
                </a>{" "}
                <span>{comment.text}</span>
              </div>
            ))}
            <form className="flex gap-2" onSubmit={e => {
              e.preventDefault();
              if (!text.trim()) return;
              update({ ...post, comments: [...post.comments, { author: "eu", text: text.trim() }] });
              setText("");
            }}>
              <input id="comment" className="min-w-0 flex-1 rounded-xl border border-slate-400 p-2" aria-label="Comentário"
                placeholder="Escreva um comentário" value={text} onChange={e => setText(e.target.value)} />
              <Button type="submit" aria-label="Enviar comentário" disabled={!text.trim()} size="sm"><PiPaperPlaneTilt /></Button>
            </form>
          </section>
        )}
      </div>
    </article>
  );
}

function Profile({ profile, posts }: { profile: SocialProfile; posts: SocialPost[] }) {
  return (
    <section className="social-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar size="md" name={profile.name} src={profile.avatar} />
        <div className="min-w-0 flex-1"><h2 className="text-xl font-extrabold">{profile.name}</h2><Username value={profile.username} /></div>
        {profile.id === "eu" && <ButtonLink variant="secondary" href="#editar">Editar perfil</ButtonLink>}
      </div>
      <p className="my-5 whitespace-pre-wrap">{profile.bio}</p>
      <h3 className="mb-3 font-bold">{posts.length} {posts.length === 1 ? "publicação" : "publicações"}</h3>
      <div className={cn("grid grid-cols-2 gap-2 sm:gap-3", posts.length >= 3 && "sm:grid-cols-3")}>
        {posts.map(post => (
          <a key={post.id} href={"#post/" + post.id} className="group relative overflow-hidden rounded-xl bg-slate-100"
            aria-label={`${post.caption} · ${post.likes} ${post.likes === 1 ? "curtida" : "curtidas"} · ${post.comments.length} ${post.comments.length === 1 ? "comentário" : "comentários"}`}>
            <Image unoptimized width={480} height={480} src={post.image} alt={post.caption}
              className="aspect-square w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.03]" />
            <span aria-hidden className="absolute inset-0 flex flex-wrap items-end justify-center gap-x-4 bg-linear-to-t from-black/80 via-transparent to-transparent p-3 font-bold text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity">
              <span className="flex items-center gap-1"><PiHeartFill />{post.likes}</span>
              <span className="flex items-center gap-1"><PiChatCircle />{post.comments.length}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function SocialApp() {
  const route = useSyncExternalStore(subscribe, () => window.location.hash.slice(1) || "feed", () => "feed");
  const [profiles, setProfiles] = useState(mockProfiles);
  const [posts, setPosts] = useState(mockPosts);
  const focusComment = useRef(false);
  const [view, id] = route.split("/");
  const showSidebar = view !== "criar" && !(view === "perfil" && id === "eu");
  const me = profiles.find(p => p.id === "eu")!;
  const profile = profiles.find(p => p.id === id);
  const post = posts.find(p => p.id === id);
  const update = (next: SocialPost) => setPosts(list => list.map(p => p.id === next.id ? next : p));
  useEffect(() => {
    if (focusComment.current) {
      focusComment.current = false;
      document.getElementById("comment")?.focus();
      return;
    }
    document.getElementById("social-content")?.focus({ preventScroll: true });
    document.documentElement.scrollTop = 0;
  }, [route]);

  function content() {
    switch (view) {
      case "feed":
        return (
          <>
            <h1>Feed</h1>
            {posts.map(p => (
              <Publication key={p.id} post={p} profiles={profiles} detail={false} update={update}
                onComment={() => {
                  focusComment.current = true;
                  window.location.hash = "post/" + p.id;
                }}
              />
            ))}
          </>
        );
      case "buscar":
        return <><h1>Buscar pessoas</h1><Directory profiles={profiles} search /></>;
      case "perfil":
        if (profile) return <><h1>{profile.id === "eu" ? "Meu perfil" : "Perfil"}</h1><Profile profile={profile} posts={posts.filter(p => p.author === id)} /></>;
        break;
      case "post":
        if (post) return <><h1>Publicação</h1><Publication post={post} profiles={profiles} detail update={update} /></>;
        break;
      case "criar":
        return <CreatePost demo={{ onCancel: () => { window.location.hash = "feed"; }, onCreate: (image, caption) => {
          setPosts(list => [{ id: String(list.length + 1), author: me.id, image, caption, time: "Agora", likes: 0, liked: false, comments: [] }, ...list]);
          window.location.hash = "feed";
        } }} />;
      case "editar":
        return <EditProfile profile={me} onCancel={() => { window.location.hash = "perfil/eu"; }} onSave={next => {
          setProfiles(list => list.map(p => p.id === me.id ? next : p));
          window.location.hash = "perfil/eu";
        }} />;
    }
    return <EmptyState icon={<PiMagnifyingGlass />} title="Conteúdo indisponível" action={<a href="#feed">Voltar ao feed</a>} />;
  }

  return (
    <div className="social">
      <header className="social-top">
        <div className="social-width flex items-center justify-between gap-3">
          <a href="#feed" className="flex items-center gap-2 text-xl font-black tracking-tight">
            <Image src="/ct-Icon.png" width={33} height={35} alt="" /> CT Junior
          </a>
          <Link href="/" prefetch={false} className="flex min-h-11 items-center gap-2 font-bold"><PiArrowLeft /> Sair da demo</Link>
        </div>
      </header>
      <div className="social-note"><strong>Demonstração</strong> · Dados fictícios. Alterações só nesta aba, até recarregar.</div>
      <div className={cn("social-width social-body", !showSidebar && "social-body-wide")}>
        <nav aria-label="Comunidade">
          {destinations.map(([path, label, Icon]) => (
            <a key={path} aria-label={label} href={"#" + path}
              aria-current={route === path ? "page" : undefined}>
              <Icon aria-hidden /><span>{label}</span>
            </a>
          ))}
        </nav>
        <main id="social-content" tabIndex={-1} key={route} className="grid min-w-0 gap-5 outline-none">{content()}</main>
        {showSidebar && (
          <aside className="grid min-w-0 gap-4">
            <section className="social-panel grid gap-4 p-5">
              <Person profile={me} />
              <p>{me.bio}</p>
              <ButtonLink variant="secondary" href="#perfil/eu">Ver meu perfil</ButtonLink>
            </section>
            <Directory profiles={profiles.filter(p => p.id !== me.id)} />
          </aside>
        )}
      </div>
    </div>
  );
}

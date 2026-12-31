import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { getApiErrorStatus } from "@/lib/errors";
import { PostList } from "@/components/social/post-list";
import { listMyPosts } from "@/services/post.service";
import { UpdateNameForm, UpdatePhotoForm } from "@/components/profile/profile-forms";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Username } from "@/components/ui/username";
import { getCurrentUser, getProfile } from "@/services/user.service";

export const metadata: Metadata = { title: "Meu perfil" };

async function renderProfile(username: string, authorId?: string | string[]) {
  const user = await getProfile(username).catch(error => {
    unstable_rethrow(error);
    return getApiErrorStatus(error) === 404 ? "Usuário não encontrado." : "Não foi possível consultar este perfil.";
  });
  if (typeof user === "string") return <p role="alert">{user}</p>;
  if (authorId !== undefined && user.id !== authorId) {
    return <p role="alert">Este nome de usuário não corresponde mais ao autor da publicação.</p>;
  }
  return (
      <>
        <section className="my-6 flex flex-wrap items-center gap-3">
          <Avatar name={user.name} src={user.avatarUrl} size="md" />
          <h2 className="text-xl font-bold"><Username value={user.name} /></h2>
        </section>
        <PostList posts={user.posts} grid />
      </>
  );
}

export default async function ProfilePage({ searchParams }: PageProps<"/perfil">) {
  const { usuario, buscar, autorId } = await searchParams;
  const username = typeof usuario === "string" ? usuario.trim() : "";
  if (buscar === "1" || usuario !== undefined) {
    return (
      <>
        <PageHeader title="Buscar perfil" action={<Link href="/perfil">Meu perfil</Link>} />
        <Form action="/perfil" prefetch={false} className="mb-5 flex flex-wrap gap-2">
          <input name="usuario" required defaultValue={username} placeholder="Nome de usuário exato"
            aria-label="Nome de usuário exato" className="min-w-0 flex-1 basis-52 rounded-xl border p-3" />
          <Button type="submit">Buscar</Button>
        </Form>
        {username && await renderProfile(username, autorId)}
      </>
    );
  }
  function handleLoadError(error: unknown) {
    unstable_rethrow(error);
    return null;
  }
  const [currentUser, posts] = await Promise.all([
    getCurrentUser().then(async user => {
      const profile = await getProfile(user.username).catch(handleLoadError);
      const avatarUrl = profile?.id === user.id ? profile.avatarUrl : null;
      return { ...user, avatarUrl };
    }).catch(handleLoadError),
    listMyPosts().catch(handleLoadError),
  ]);

  return (
    <>
      <PageHeader title="Meu perfil" description={currentUser
        ? <span className="flex items-center gap-3 wrap-anywhere">
            {currentUser.avatarUrl && <Avatar name={currentUser.username} src={currentUser.avatarUrl} size="md" />}
            <Username value={currentUser.username} />
          </span>
        : <span role="alert">Não foi possível carregar seu nome de usuário.</span>
      } action={
        <ButtonLink href="/perfil?buscar=1" variant="secondary">
          Buscar perfil
        </ButtonLink>
      } />
      <div className="grid gap-10 md:grid-cols-2">
        <UpdatePhotoForm />
        <UpdateNameForm />
      </div>
      <h2 className="my-6 text-xl font-bold">Minhas publicações</h2>
      {posts ? <PostList posts={posts} own grid /> : <p role="alert">Não foi possível carregar suas publicações.</p>}
    </>
  );
}

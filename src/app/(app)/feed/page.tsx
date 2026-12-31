import { unstable_rethrow } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { PostList } from "@/components/social/post-list";
import { CreatePost } from "@/components/social/social-forms";
import { listPosts } from "@/services/post.service";
import { getCurrentUser } from "@/services/user.service";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = { title: "Feed" };

export default async function FeedPage({ searchParams }: PageProps<"/feed">) {
  if ((await searchParams).criar === "1") return <CreatePost />;
  function handleError(error: unknown) {
    unstable_rethrow(error);
    return null;
  }
  const [posts, me] = await Promise.all([
    listPosts().catch(handleError),
    getCurrentUser().catch(handleError),
  ]);
  return (
    <>
      <PageHeader title="Feed" action={
        <ButtonLink href="/feed?criar=1">Criar publicação</ButtonLink>
      } />
      {posts ? <PostList posts={posts} currentUserId={me?.id} /> : <p role="alert">Não foi possível carregar o feed. Tente novamente.</p>}
    </>
  );
}

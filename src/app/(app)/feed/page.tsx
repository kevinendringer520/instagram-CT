import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { PostList } from "@/components/social/post-list";
import { CreatePost } from "@/components/social/social-forms";
import { listPosts } from "@/services/post.service";
import { getCurrentUser, getProfile } from "@/services/user.service";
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
  let feedAuthor = null;
  if (me && posts?.some(post => post.userId === me.id)) {
    const profile = await getProfile(me.username).catch(handleError);
    feedAuthor = { id: me.id, name: me.username, avatarUrl: profile?.id === me.id ? profile.avatarUrl : null };
  }
  return (
    <>
      <PageHeader title="Feed" action={
        <Link href="/feed?criar=1" className="rounded-xl bg-ct-orange px-5 py-3 font-bold">Criar publicação</Link>
      } />
      {posts ? <PostList posts={posts} feedAuthor={feedAuthor} /> : <p role="alert">Não foi possível carregar o feed. Tente novamente.</p>}
    </>
  );
}

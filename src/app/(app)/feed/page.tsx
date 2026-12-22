import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { PostList } from "@/components/social/post-list";
import { CreatePost } from "@/components/social/social-forms";
import { listPosts } from "@/services/post.service";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = { title: "Feed" };

export default async function FeedPage({ searchParams }: PageProps<"/feed">) {
  if ((await searchParams).criar === "1") return <CreatePost />;
  const posts = await listPosts().catch(error => {
    unstable_rethrow(error);
    return null;
  });
  return (
    <>
      <PageHeader title="Feed" action={
        <Link href="/feed?criar=1" className="rounded-xl bg-ct-orange px-5 py-3 font-bold">Criar publicação</Link>
      } />
      {posts ? <PostList posts={posts} /> : <p role="alert">Não foi possível carregar o feed. Tente novamente.</p>}
    </>
  );
}

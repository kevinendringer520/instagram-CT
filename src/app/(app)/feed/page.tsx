import Link from "next/link";
import { PiImages } from "react-icons/pi";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = { title: "Feed" };

export default function FeedPage() {
  return (
    <>
      <PageHeader title="Feed" />
      <EmptyState
        icon={<PiImages />}
        title="O feed da comunidade ainda não está conectado"
        description="Explore publicações de exemplo, crie uma prévia e conheça os perfis. A demonstração usa dados fictícios, separados da sua conta."
        action={<Link href="/demo" className="rounded-xl bg-ct-orange px-5 py-3 font-bold">Explorar o feed de demonstração</Link>}
      />
    </>
  );
}

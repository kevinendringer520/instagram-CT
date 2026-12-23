import { Sidebar } from "@/components/layout/sidebar";
import { KnownAuthorsProvider } from "@/components/social/known-authors";
import { getToken } from "@/lib/session";
import { redirect } from "next/navigation";

/** A identidade não é inferida do JWT. Cada serviço valida a autorização com a API. */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  if (!(await getToken())) redirect("/login");

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="p-4 sm:p-8 lg:ml-72">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5 shadow-sm sm:p-8">
          <KnownAuthorsProvider>{children}</KnownAuthorsProvider>
        </div>
      </main>
    </div>
  );
}

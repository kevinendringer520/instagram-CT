import "./login.css";

/** Layout das rotas públicas: o grupo (auth) não aparece na URL. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="ct-auth flex min-h-screen items-center justify-center px-4">
      <div className="w-full">
        <div className="login-brand" role="img" aria-label="CT Junior">
          <span>Tecnologia, construção civil e gestão empresarial</span>
        </div>
        {children}
      </div>
    </main>
  );
}


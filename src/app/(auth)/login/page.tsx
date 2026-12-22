import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: { absolute: "Entrar | Rede social da CT Junior" },
  description: "Entre na rede social da CT Junior para acompanhar as publicações da comunidade.",
};

export default function LoginPage() {
  return <LoginForm />;
}

import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: { absolute: "Cadastro | Rede social da CT Junior" },
  description: "Crie sua conta na rede social da CT Junior.",
};

export default function RegisterPage() {
  return (
    <>
      <h1>Realizar Cadastro</h1>
      <RegisterForm />
    </>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PiUserCircleFill } from "react-icons/pi";
import { registerAction } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialFormState);

  return (
    <form data-register aria-label="Cadastro" action={formAction} noValidate className="flex flex-col gap-6">
      <FormMessage state={state} tone="dark" />

      <Field
        tone="dark"
        label="E-mail"
        required
        name="email"
        type="email"
        autoComplete="email"
        placeholder="E-mail"
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <Field
        tone="dark"
        label="Nome de usuário"
        name="nome"
        autoComplete="username"
        icon={<PiUserCircleFill aria-hidden="true" />}
        placeholder="Até 15 caracteres"
        required
        maxLength={15}
        defaultValue={state.values?.nome}
        errors={state.fieldErrors?.nome}
      />
      <p className="text-sm text-white">A senha precisa ter ao menos 6 caracteres e incluir um símbolo.</p>
      <Field
        tone="dark"
        label="Senha"
        name="senha"
        type="password"
        autoComplete="new-password"
        placeholder="Senha"
        required
        minLength={6}
        errors={state.fieldErrors?.senha}
      />
      <Field
        tone="dark"
        label="Confirmar senha"
        passwordLabel="confirmação de senha"
        name="confirmarSenha"
        type="password"
        autoComplete="new-password"
        placeholder="Confirmar senha"
        required
        minLength={6}
        errors={state.fieldErrors?.confirmarSenha}
      />

      <div className="register-actions">
        <SubmitButton size="lg" pendingLabel="Cadastrando..." className="border border-white">
          Cadastrar
        </SubmitButton>
      </div>

      <Link href="/login" className="mx-auto inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-orange-200 focus-visible:outline-2 focus-visible:outline-offset-2">
        Já tem uma conta? Entrar
      </Link>
    </form>
  );
}

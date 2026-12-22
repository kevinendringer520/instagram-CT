"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

const fieldStyle = "[&>label]:sr-only";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialFormState);

  return (
    <form data-login aria-label="Entrar" action={formAction} noValidate className="flex flex-col gap-5 sm:gap-6">
      <FormMessage state={state} tone="dark" />

      <Field
        tone="dark"
        label="E-mail"
        className={fieldStyle}
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Login"
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <Field
        tone="dark"
        label="Senha"
        className={fieldStyle}
        name="senha"
        type="password"
        required
        autoComplete="current-password"
        placeholder="Senha"
        errors={state.fieldErrors?.senha}
      />

      <SubmitButton size="lg" pendingLabel="Entrando..." className="mx-auto border border-white">
        Entrar
      </SubmitButton>

      <Link
        href="/cadastro"
        className="flex min-h-11 items-center justify-center text-center text-white underline underline-offset-4 hover:text-orange-200 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Clique aqui para se cadastrar!
      </Link>
    </form>
  );
}

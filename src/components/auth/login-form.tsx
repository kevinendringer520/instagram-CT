"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

const fieldStyle = "[&>label]:sr-only";
const linkStyle = "inline-flex min-h-8 items-center justify-center underline underline-offset-4 hover:text-orange-200 focus-visible:outline-2 focus-visible:outline-offset-2";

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
        minLength={4}
        autoComplete="current-password"
        placeholder="Senha"
        errors={state.fieldErrors?.senha}
      />

      <SubmitButton size="lg" pendingLabel="Entrando..." className="mx-auto border border-white">
        Entrar
      </SubmitButton>

      <div className="text-center text-white">
        <details>
          <summary className={`${linkStyle} cursor-pointer list-none`}>Não possui senha?</summary>
          <p className="pb-2 text-sm text-white/85">A recuperação de senha ainda não está disponível.</p>
        </details>
        <Link href="/cadastro" className={linkStyle}>
          Clique aqui para se cadastrar!
        </Link>
        <div className="mt-2 text-sm text-orange-200">
          <Link href="/demo" className={linkStyle}>Explorar demonstração sem login</Link>
        </div>
      </div>
    </form>
  );
}

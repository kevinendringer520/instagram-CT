"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PiUserCircleFill } from "react-icons/pi";
import { registerAction } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

const fieldStyle = "[&>label]:sr-only";
const photoHint = "A foto pode ser configurada no perfil após o login.";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialFormState);

  return (
    <form data-register aria-label="Cadastro" action={formAction} noValidate className="flex flex-col gap-6">
      <FormMessage state={state} tone="dark" />

      <Field
        tone="dark"
        label="E-mail"
        className={fieldStyle}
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
        className={fieldStyle}
        name="nome"
        autoComplete="username"
        placeholder="Usuário (até 15 caracteres)"
        required
        maxLength={15}
        defaultValue={state.values?.nome}
        errors={state.fieldErrors?.nome}
      />
      <p className="text-sm text-white">Use pelo menos 6 caracteres e um caractere especial na senha.</p>
      <Field
        tone="dark"
        label="Senha"
        className={fieldStyle}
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
        className={fieldStyle}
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
        <PiUserCircleFill role="img" title={photoHint} aria-label={photoHint} className="text-white" />
      </div>

      <Link href="/login" className="mx-auto inline-flex min-h-11 items-center text-white underline underline-offset-4 hover:text-orange-200 focus-visible:outline-2 focus-visible:outline-offset-2">
        Voltar ao login
      </Link>
    </form>
  );
}

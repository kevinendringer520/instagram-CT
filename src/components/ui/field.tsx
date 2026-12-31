"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { PiEye, PiEyeClosed } from "react-icons/pi";
import { cn } from "@/lib/cn";

type BaseProps = {
  label: string;
  passwordLabel?: string;
  icon?: ReactNode;
  errors?: string[];
  /** "dark" para os formulários sobre fundo preto (login/cadastro). */
  tone?: "light" | "dark";
};

type InputFieldProps = BaseProps & ComponentProps<"input"> & { multiline?: false };
type TextareaFieldProps = BaseProps & ComponentProps<"textarea"> & { multiline: true };

/** Campo com label acessível, ícone opcional e mensagens de erro do Zod. */
export function Field(props: InputFieldProps | TextareaFieldProps) {
  const { label, passwordLabel = "senha", icon, errors, tone = "light", className, multiline, ...rest } = props;
  const [visible, setVisible] = useState(false);
  const isPassword = !props.multiline && props.type === "password";
  const EyeIcon = visible ? PiEyeClosed : PiEye;
  const generatedId = useId();
  const id = rest.id ?? generatedId;
  const errorId = `${id}-error`;
  const hasError = Boolean(errors?.length);

  const control = cn(
    "w-full bg-transparent outline-none placeholder:opacity-60",
    tone === "dark" ? "text-white" : "text-ct-black",
  );

  return (
    <div className={cn("flex w-full flex-col gap-1", className)}>
      <label htmlFor={id} className={cn("text-sm font-semibold", tone === "dark" ? "text-white/80" : "text-ct-black/70")}>
        {label}
      </label>
      <div
        className={cn(
          "flex items-start gap-3 transition-colors focus-within:border-ct-orange/60",
          multiline ? "rounded-2xl border bg-white p-4" : "border-b pb-2",
          hasError ? "border-danger" : tone === "dark" ? "border-white/25" : "border-slate-300",
        )}
      >
        {icon && (
          <span aria-hidden className={cn("mt-0.5 text-2xl", tone === "dark" ? "text-white" : "text-ct-black/60")}>
            {icon}
          </span>
        )}
        {multiline ? (
          <textarea
            id={id}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
            className={cn(control, "min-h-48 resize-none")}
            {...(rest as ComponentProps<"textarea">)}
          />
        ) : (
          <input
            id={id}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
            className={cn(control, "text-lg")}
            {...(rest as ComponentProps<"input">)}
            type={isPassword && visible ? "text" : (rest as ComponentProps<"input">).type}
          />
        )}
        {isPassword && (
          <button
            type="button"
            aria-label={`${visible ? "Ocultar" : "Mostrar"} ${passwordLabel}`}
            aria-controls={id}
            onClick={() => setVisible(value => !value)}
            className="flex w-11 shrink-0 cursor-pointer items-center justify-center self-stretch rounded-md text-2xl text-ct-black transition-colors hover:bg-ct-orange/20 focus-visible:outline-2 focus-visible:-outline-offset-2"
          >
            <EyeIcon aria-hidden="true" />
          </button>
        )}
      </div>
      {hasError && (
        <p id={errorId} className={cn("text-sm", tone === "dark" ? "text-orange-300" : "text-danger")}>
          {errors![0]}
        </p>
      )}
    </div>
  );
}

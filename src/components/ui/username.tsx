import { cn } from "@/lib/cn";

/** Exibe usernames com o mesmo prefixo em feed, perfis e listas. */
export function Username({ value, className }: { value: string | null | undefined; className?: string }) {
  if (!value) return null;
  return <span className={cn("wrap-anywhere", className)}>@{value}</span>;
}

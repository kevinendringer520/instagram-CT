import "server-only";
import { z } from "zod";

/**
 * Valide ao criar o cliente. O build e a demonstração não precisam da API.
 * Nunca exponha a URL/segredos do backend com o prefixo NEXT_PUBLIC_:
 * todas as chamadas à API acontecem no servidor do Next.
 */
const envSchema = z.object({
  API_URL: z.url({ error: "API_URL deve ser uma URL válida (veja .env.example)" }),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export function getEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) throw new Error("Configuração da API indisponível.");
  return result.data;
}

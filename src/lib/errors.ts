import { isAxiosError } from "axios";

export function getPhotoUploadError(error: unknown): string | undefined {
  if (!isAxiosError(error)) return;
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "O envio demorou demais. Confira em Meu perfil, em outra aba, se a foto foi salva antes de reenviar.";
  }
  if (!error.response) return "Conexão interrompida. Confira se a foto foi salva antes de reenviar.";
  if (error.response.status === 415) return "O servidor recusou o formato da imagem.";
  if (error.response.status >= 500) return "Erro no servidor. Confira se a foto foi salva antes de reenviar.";
}

export const NETWORK_ERROR_MESSAGE =
  "Não foi possível conectar ao servidor. Verifique se o backend está rodando.";

/** Extrai a mensagem de erro enviada pelo backend (`{ message }`) ou usa um fallback. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) return NETWORK_ERROR_MESSAGE;

    const message = (error.response.data as { message?: unknown } | undefined)?.message;
    if (typeof message === "string" && message.trim()) return message;
  }

  return fallback;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}

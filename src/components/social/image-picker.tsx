"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { imageSchema, imageTypes } from "@/schemas/image";

type Selection = {
  file?: File;
  value: string | null;
  progress?: number;
  error?: string;
};

export function useLocalImage(initial: string | null = null) {
  const [selection, setSelection] = useState<Selection>({ value: initial });
  const reader = useRef<FileReader | null>(null);

  function stop() {
    reader.current?.abort();
    reader.current = null;
  }

  useEffect(() => stop, []);

  function select(files: FileList) {
    if (!files.length) return;
    stop();
    const { value, file } = selection;
    const parsed = imageSchema.safeParse(files[0]);
    if (files.length > 1 || !parsed.success) {
      setSelection({ value, file, error: files.length > 1
        ? "Selecione apenas uma imagem."
        : parsed.error?.issues[0].message });
      return;
    }

    const current = new FileReader();
    reader.current = current;
    setSelection({ value, file, progress: 0 });
    current.onprogress = ({ loaded, total }) => {
      if (total) setSelection({ value, file, progress: Math.round(100 * loaded / total) });
    };
    current.onerror = () => setSelection({ value, file, error: "Não foi possível ler a imagem." });
    current.onload = async () => {
      const url = String(current.result);
      const preview = new Image();
      preview.src = url;
      try {
        await preview.decode();
        if (reader.current === current) setSelection({ value: url, file: parsed.data });
      } catch {
        if (reader.current === current) {
          setSelection({ value, file, error: "A imagem é inválida ou está corrompida." });
        }
      }
    };
    current.readAsDataURL(parsed.data);
  }

  function reset(value: string | null) {
    stop();
    setSelection({ value, file: value ? selection.file : undefined });
  }

  return { ...selection, select, reset, blocked: selection.progress !== undefined || !!selection.error };
}

export function ImagePicker({ image, profile = false, missing = false }: {
  image: ReturnType<typeof useLocalImage>;
  profile?: boolean;
  missing?: boolean;
}) {
  const id = useId();
  const error = image.error ?? (missing && !image.value && !image.blocked ? "Selecione uma imagem." : null);
  return (
    <div className="space-y-2 text-center">
      <label
        className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-teal-700 bg-teal-50 p-4 text-[#00393b] hover:bg-teal-100 focus-within:outline-2"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (event.currentTarget.querySelector("input:disabled")) return;
          image.select(event.dataTransfer.files);
        }}
      >
        {image.value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.value} alt="Prévia da imagem" className={profile
            ? "size-28 rounded-full object-cover"
            : "max-h-72 rounded-xl object-contain"} />
        )}
        <input
          className="sr-only"
          type="file"
          accept={imageTypes.join(",")}
          aria-label={profile ? "Foto de perfil" : "Imagem da publicação"}
          aria-invalid={!!error}
          aria-describedby={error ? id : undefined}
          onChange={({ currentTarget }) => {
            if (currentTarget.files) image.select(currentTarget.files);
            currentTarget.value = "";
          }}
        />
        <strong>{image.value ? "Substituir imagem" : "Selecione ou arraste uma imagem"}</strong>
        <span className="text-sm">PNG, JPEG ou WebP até 5 MB</span>
      </label>
      {image.progress !== undefined && <p role="status">Lendo imagem… {image.progress}%</p>}
      {error && <p id={id} role="alert" className="text-danger">{error}</p>}
      {image.blocked && (
        <Button variant="ghost" onClick={() => image.reset(image.value)}>Descartar seleção</Button>
      )}
      {image.value && <Button variant="ghost" onClick={() => image.reset(null)}>Remover imagem</Button>}
    </div>
  );
}

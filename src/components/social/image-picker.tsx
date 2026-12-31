"use client";

import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { PiCloudArrowUpDuotone } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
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
  const [dragging, setDragging] = useState(false);
  const error = image.error ?? (missing && !image.value && !image.blocked ? "Selecione uma imagem." : null);

  function handleDrag(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!event.dataTransfer.types.includes("Files") || event.currentTarget.control?.matches(":disabled")) return;
    setDragging(true);
  }

  return (
    <div className="space-y-2 text-center">
      <label
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 text-[#00393b] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-teal-800 motion-safe:transition-colors [&>:not(input)]:pointer-events-none",
          profile ? "min-h-44" : "min-h-56 sm:min-h-64",
          dragging
            ? "border-teal-700 bg-teal-100 ring-4 ring-teal-700/15"
            : "border-dashed border-teal-700/40 bg-teal-50/60 hover:border-teal-700 hover:bg-teal-50",
        )}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (event.currentTarget.control?.matches(":disabled")) return;
          image.select(event.dataTransfer.files);
        }}
      >
        {image.value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.value} alt="Prévia da imagem" draggable={false} className={cn(
            profile ? "size-32 rounded-full object-cover" : "aspect-4/3 max-h-[45dvh] w-full rounded-xl bg-white object-contain",
            dragging && "opacity-50",
          )} />
        ) : (
          <span className="mb-2 rounded-full bg-white p-3 text-teal-800 shadow-sm">
            <PiCloudArrowUpDuotone aria-hidden className="size-10" />
          </span>
        )}
        <input
          className="sr-only"
          type="file"
          accept={imageTypes.join(",")}
          aria-label={profile ? "Foto de perfil" : "Imagem da publicação"}
          aria-invalid={!!error}
          aria-describedby={error ? id : `${id}-formats`}
          onChange={({ currentTarget }) => {
            if (currentTarget.files) image.select(currentTarget.files);
            currentTarget.value = "";
          }}
        />
        <strong aria-live="polite">
          {dragging ? "Solte a imagem aqui" : image.value ? "Substituir imagem" : "Selecione ou arraste uma imagem"}
        </strong>
        <span id={`${id}-formats`} className="text-sm text-slate-600">PNG, JPEG ou WebP até 5 MB</span>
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

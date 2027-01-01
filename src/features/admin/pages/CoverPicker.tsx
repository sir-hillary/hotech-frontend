import { useRef, useState } from "react";
import { ImagePlus, Undo2, Trash2 } from "lucide-react";

export type CoverChange = { name: string; preview: string } | null | undefined;

async function previewFile(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw Error("Choose a JPG, PNG or WebP file.");
  if (file.size > 12 * 1024 * 1024)
    throw Error("Choose an image smaller than 12 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw Error("This image could not be opened. Try another file.");
  });
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Image preview unavailable in this browser.");
    for (const limit of [1920, 1440, 1024]) {
      const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.94),
      );
      if (!blob || blob.size > 2 * 1024 * 1024) continue;
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(Error("Could not read this image."));
        reader.readAsDataURL(blob);
      });
    }
    throw Error("Try a smaller image.");
  } finally {
    bitmap.close();
  }
}

export default function CoverPicker({
  change,
  custom,
  onChange,
  processing,
  setProcessing,
  busy,
}: {
  change: CoverChange;
  custom: boolean;
  onChange: (value: CoverChange) => void;
  processing: boolean;
  setProcessing: (value: boolean) => void;
  busy: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  async function select(files: File[]) {
    if (!files[0] || processing || busy) return;
    setError("");
    if (files.length !== 1) {
      setError("Choose one image at a time.");
      return;
    }
    setProcessing(true);
    try {
      onChange({ name: files[0].name, preview: await previewFile(files[0]) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open image.");
    } finally {
      setProcessing(false);
    }
  }
  const hasImage = change === undefined ? custom : !!change;
  return (
    <div className="cover-picker">
      <input
        hidden
        ref={input}
        type="file"
        aria-label="Project cover file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          void select(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="file-drop"
        data-dragging={dragging}
        disabled={processing || busy}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void select(Array.from(e.dataTransfer.files));
        }}
        onClick={() => input.current?.click()}
      >
        <ImagePlus />
        <span>
          {processing
            ? "Preparing preview…"
            : hasImage
              ? "Replace cover"
              : "Upload cover"}
        </span>
        <span>Drop an image or browse files</span>
        <span>JPG, PNG or WebP · Up to 12 MB</span>
      </button>
      {error && <p role="alert">{error}</p>}
      <p role="status">
        {change === null
          ? "Default cover selected. Save to apply."
          : change
            ? change.name + " · Save to apply."
            : "Landscape images work best."}
      </p>
      {change !== undefined && (
        <button
          type="button"
          disabled={processing || busy}
          onClick={() => {
            onChange(undefined);
            setError("");
          }}
        >
          <Undo2 /> Undo
        </button>
      )}
      {hasImage && custom && (
        <button
          type="button"
          disabled={processing || busy}
          onClick={() => {
            onChange(null);
            setError("");
          }}
        >
          <Trash2 /> Remove cover
        </button>
      )}
    </div>
  );
}

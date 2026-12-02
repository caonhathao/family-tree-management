"use client";

import React from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface MediaUploadProps {
  onUpload?: (file?: File) => void | Promise<void>;
  albumId?: string;
}

export function MediaUpload({ onUpload }: MediaUploadProps) {
  const [file, setFile] = React.useState<File | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const pickFile = (next: File | null) => {
    setFile(next);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(15);
    try {
      const timer = window.setInterval(() => {
        setProgress((prev) => (prev >= 90 ? prev : prev + 15));
      }, 120);
      await onUpload?.(file);
      window.clearInterval(timer);
      setProgress(100);
    } finally {
      window.setTimeout(() => {
        setUploading(false);
        setProgress(0);
        setFile(null);
      }, 300);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files?.[0] ?? null;
    pickFile(dropped);
  };

  return (
    <div className={"flex flex-col gap-3"}>
      <div
        role={"button"}
        tabIndex={0}
        aria-label={"Kéo thả hoặc chọn ảnh"}
        onKeyDown={handleKeyDown}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={
          "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
          (dragging
            ? "border-primary bg-primary/5"
            : "border-border bg-muted/30 hover:bg-muted/50")
        }
      >
        <Upload
          className={"size-8 text-muted-foreground"}
          aria-hidden={"true"}
        />
        <p className={"text-sm font-medium"}>Kéo thả hoặc chọn ảnh</p>
        <p className={"text-xs text-muted-foreground"}>
          JPG / WEBP · tối đa 2 MB
        </p>
        <Button
          type={"button"}
          variant={"outline"}
          size={"sm"}
          onClick={(event) => {
            event.stopPropagation();
            inputRef.current?.click();
          }}
        >
          Chọn ảnh
        </Button>
      </div>

      <Input
        ref={inputRef}
        type={"file"}
        accept={"image/*"}
        className={"sr-only"}
        aria-label={"Chọn ảnh"}
        onChange={(event) => pickFile(event.target.files?.[0] ?? null)}
      />

      {file ? (
        <div
          className={
            "flex flex-col gap-2 rounded-lg border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
          }
        >
          <span className={"truncate text-sm"}>{file.name}</span>
          <Button
            type={"button"}
            size={"sm"}
            onClick={() => void handleUpload()}
            disabled={uploading}
          >
            {uploading ? "Đang tải..." : "Tải ảnh lên"}
          </Button>
        </div>
      ) : null}

      {uploading ? (
        <div
          className={"h-2 w-full overflow-hidden rounded-full bg-muted"}
          role={"progressbar"}
          aria-label={"Tiến trình tải lên"}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={"h-full bg-primary transition-all"}
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

export default MediaUpload;

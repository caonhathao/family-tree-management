"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface MediaUploadProps {
  onUpload?: (file?: File) => void | Promise<void>;
  albumId?: string;
}

export function MediaUpload({ onUpload }: MediaUploadProps) {
  const [file, setFile] = React.useState<File | null>(null);

  const handleUpload = async () => {
    await onUpload?.(file ?? undefined);
    setFile(null);
  };

  return (
    <div className={"flex items-center gap-2"}>
      <Input
        type={"file"}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        aria-label={"Chọn ảnh"}
      />
      <Button type={"button"} onClick={handleUpload}>
        Tải ảnh lên
      </Button>
    </div>
  );
}

export default MediaUpload;


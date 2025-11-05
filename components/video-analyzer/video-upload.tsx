"use client";

import { useCallback, useState } from "react";
import { Upload, Film } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoUploadProps {
  onVideoUpload: (file: File) => void | Promise<void>;
}

export function VideoUpload({ onVideoUpload }: VideoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('video/')) {
        onVideoUpload(file);
      }
    },
    [onVideoUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onVideoUpload(file);
      }
    },
    [onVideoUpload]
  );

  return (
    <div className="w-full">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-[500px] border-2 border-dashed rounded-3xl transition-all cursor-pointer",
          isDragging
            ? "border-primary bg-primary/10 scale-[0.98]"
            : "border-muted-foreground/20 hover:border-primary/50 hover:bg-accent/30"
        )}
      >
        <input
          type="file"
          accept="video/*"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="flex flex-col items-center gap-6 pointer-events-none">
          <div className="relative opacity-60">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
            <Film className="relative w-20 h-20 text-foreground" />
          </div>
          
          <h3 className="text-2xl font-semibold text-foreground">Upload Video</h3>
          
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-medium shadow-lg">
              <Upload className="w-5 h-5" />
              Choose File
            </div>
            <p className="text-sm text-muted-foreground">
              MP4, MOV, AVI, HEVC supported
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


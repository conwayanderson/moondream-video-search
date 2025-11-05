"use client";

import { VideoAnalyzer } from "@/components/video-analyzer/video-analyzer";

export default function VideoPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="container mx-auto px-4 py-8">
        <VideoAnalyzer />
      </div>
    </div>
  );
}


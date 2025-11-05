"use client";

import { useState, useEffect, useRef } from "react";
import { VideoUpload } from "./video-upload";
import { VideoPlayer } from "./video-player";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchTab } from "./search-tab";
import { AnnotateTab } from "./annotate-tab";
import type { Caption, SearchResult, AnnotationJob } from "./types";

export function VideoAnalyzer() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null); // Separate URL for playback
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [annotationJobs, setAnnotationJobs] = useState<AnnotationJob[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [seekToTime, setSeekToTime] = useState<number | null>(null);
  const lastSearchQueryRef = useRef<string>("");

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
      if (playbackUrl) {
        URL.revokeObjectURL(playbackUrl);
      }
    };
  }, [videoUrl, playbackUrl]);

  const handleVideoUpload = async (file: File) => {
    // Clear any previous errors
    setError(null);
    setCaptions([]);
    setSearchResults([]);
    setAnnotationJobs([]);
    
    // Create a temporary blob URL to show video player immediately
    const tempUrl = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoUrl(tempUrl);
    setPlaybackUrl(tempUrl);
    setIsGeneratingCaptions(true);
    
    console.log('[Video Upload] Uploading:', file.name, file.type, `${(file.size / 1024 / 1024).toFixed(2)}MB`);
    
    try {
      // Upload video to server for processing
      const formData = new FormData();
      formData.append('video', file);
      
      console.log('[Video Upload] Sending to server for conversion and frame extraction...');
      
      const response = await fetch('/api/video/process', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Failed to process video');
      }
      
      const data = await response.json();
      
      console.log(`[Video Upload] Server processed video: ${data.totalFrames} frames extracted`);
      
      // Replace with converted video URL (browser-compatible H.264 MP4)
      URL.revokeObjectURL(tempUrl); // Clean up temp URL
      setVideoUrl(data.video.base64);
      setPlaybackUrl(data.video.base64);
      
      // Get API key from environment variable
      const apiKey = process.env.NEXT_PUBLIC_MOONDREAM_API_KEY;
      if (!apiKey) {
        throw new Error('NEXT_PUBLIC_MOONDREAM_API_KEY environment variable is not set');
      }
      
      console.log('[Video Upload] API Key loaded:', apiKey.substring(0, 20) + '...');
      
      // Generate captions for all frames using Moondream API with API key
      const inferenceUrl = process.env.NEXT_PUBLIC_INFERENCE_URL || 'https://api.moondream.ai/v1';
      const newCaptions: Caption[] = [];
      
      console.log('[Video Upload] Generating captions for extracted frames...');
      console.log('[Video Upload] Using endpoint:', inferenceUrl);
      
      for (const frame of data.frames) {
        try {
          const captionResponse = await fetch(`${inferenceUrl}/query`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Moondream-Auth': apiKey,
            },
            body: JSON.stringify({
              image_url: frame.base64,
              question: 'Describe what you see in this scene',
            }),
          });
          
          if (captionResponse.ok) {
            const captionData = await captionResponse.json();
            newCaptions.push({
              timestamp: frame.timestamp,
              text: captionData.answer || captionData.response || 'No response',
              frameIndex: frame.index,
            });
            console.log(`Frame ${frame.index} captioned: ${captionData.answer || captionData.response}`);
          } else {
            const errorText = await captionResponse.text();
            console.error(`API error for frame ${frame.index}:`, captionResponse.status, errorText);
            console.error('Full error response:', {
              status: captionResponse.status,
              statusText: captionResponse.statusText,
              headers: Object.fromEntries(captionResponse.headers.entries()),
              body: errorText
            });
          }
        } catch (error) {
          console.error(`Failed to caption frame ${frame.index}:`, error);
        }
      }
      
      setCaptions(newCaptions);
      console.log(`[Video Upload] Successfully generated ${newCaptions.length} captions`);
      
      if (newCaptions.length === 0) {
        setError('Failed to generate captions for video frames');
      }
      
    } catch (error) {
      console.error('[Video Upload] Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`Failed to process video: ${errorMessage}`);
    } finally {
      setIsGeneratingCaptions(false);
    }
  };


  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      lastSearchQueryRef.current = "";
      return;
    }
    
    const results: SearchResult[] = captions
      .filter(caption => 
        caption.text.toLowerCase().includes(query.toLowerCase())
      )
      .map(caption => ({
        caption,
        matches: [query],
      }));
    
    setSearchResults(results);
    
    // Only auto-jump if this is a NEW search query (not the same debounced query)
    if (results.length > 0 && query !== lastSearchQueryRef.current) {
      lastSearchQueryRef.current = query;
      handleSeekToTimestamp(results[0].caption.timestamp);
    }
  };

  const handleSeekToTimestamp = (timestamp: number) => {
    setSeekToTime(timestamp);
  };

  const handleAnnotate = async (prompt: string, frequency: number) => {
    if (!videoFile) return;
    
    setError('Custom annotations are not yet implemented. Coming soon!');
    console.log('[Annotation] Custom annotations not yet implemented', { prompt, frequency });
  };

  return (
    <>
      {!videoFile || !videoUrl || !playbackUrl ? (
        <VideoUpload onVideoUpload={handleVideoUpload} />
      ) : (
        <div className="relative">
          <VideoPlayer
            videoUrl={playbackUrl}
            captions={captions}
            searchResults={searchResults}
            isGeneratingCaptions={isGeneratingCaptions}
            onTimeUpdate={setCurrentTime}
            seekToTime={seekToTime}
            onSeekComplete={() => setSeekToTime(null)}
          />
          
          {/* Moondream Logo - Top Left */}
          <div className="absolute top-4 left-4 opacity-80 hover:opacity-100 transition-opacity">
            <img
              src="/md_logo.svg"
              alt="Moondream"
              width={40}
              height={40}
            />
          </div>

          {/* Simple Search Bar - Top Right */}
          <div className="absolute top-4 right-4 w-80">
            <SearchTab
              onSearch={handleSearch}
              searchResults={searchResults}
              currentTime={currentTime}
              onSeekToTimestamp={handleSeekToTimestamp}
            />
          </div>

          {/* Error Display - Below Search */}
          {error && (
            <div className="absolute top-20 right-4 max-w-md">
              <div 
                className="rounded-xl p-4"
                style={{
                  border: '1px solid rgba(255, 99, 71, 0.5)',
                  background: 'rgba(0, 0, 0, 0.8)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-red-400">Error</h3>
                    <p className="mt-1 text-sm text-white/80">{error}</p>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="flex-shrink-0 text-white/60 hover:text-white"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* COMMENTED OUT: Overlay Panel with Results & Annotations */}
          {/* 
          <div className="absolute top-4 right-4 w-96 max-h-[calc(100%-8rem)] overflow-hidden">
            <div 
              className="rounded-2xl overflow-hidden"
              style={{
                border: '1px solid rgba(255, 255, 255, 0.3)',
                background: 'rgba(0, 0, 0, 0.3)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              }}
            >
              <Tabs defaultValue="search" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-transparent border-b border-white/10 rounded-none">
                  <TabsTrigger value="search" className="text-white data-[state=active]:bg-white/20 rounded-none">
                    Search
                  </TabsTrigger>
                  <TabsTrigger value="annotate" className="text-white data-[state=active]:bg-white/20 rounded-none">
                    Annotate
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="search" className="p-4 max-h-[500px] overflow-y-auto">
                  <SearchTab
                    onSearch={handleSearch}
                    searchResults={searchResults}
                    currentTime={currentTime}
                    onSeekToTimestamp={handleSeekToTimestamp}
                  />
                </TabsContent>
                
                <TabsContent value="annotate" className="p-4">
                  <AnnotateTab
                    onAnnotate={handleAnnotate}
                    annotationJobs={annotationJobs}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
          */}
        </div>
      )}
    </>
  );
}


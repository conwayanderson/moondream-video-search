"use client";

import { useRef, useEffect, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { Caption, SearchResult } from "./types";

interface VideoPlayerProps {
  videoUrl: string;
  captions: Caption[];
  searchResults: SearchResult[];
  isGeneratingCaptions: boolean;
  onTimeUpdate: (time: number) => void;
  seekToTime: number | null;
  onSeekComplete: () => void;
}

export function VideoPlayer({
  videoUrl,
  captions,
  searchResults,
  isGeneratingCaptions,
  onTimeUpdate,
  seekToTime,
  onSeekComplete,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentCaption, setCurrentCaption] = useState<Caption | null>(null);

  // Handle seek requests from search results
  useEffect(() => {
    if (seekToTime !== null && videoRef.current) {
      videoRef.current.currentTime = seekToTime;
      setCurrentTime(seekToTime);
      // Clear the seek request immediately to prevent interference with manual control
      onSeekComplete();
    }
  }, [seekToTime, onSeekComplete]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const time = video.currentTime;
      setCurrentTime(time);
      onTimeUpdate(time);
      
      // Find the CLOSEST caption to current time (not just first within range)
      if (captions.length === 0) {
        setCurrentCaption(null);
        return;
      }
      
      const closest = captions.reduce((prev, curr) => {
        const prevDiff = Math.abs(prev.timestamp - time);
        const currDiff = Math.abs(curr.timestamp - time);
        return currDiff < prevDiff ? curr : prev;
      });
      
      // Only show caption if it's within 1 second of current time
      if (Math.abs(closest.timestamp - time) < 1.0) {
        setCurrentCaption(closest);
      } else {
        setCurrentCaption(null);
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      console.log('[Video Player] Loaded:', {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight
      });
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    
    const handleError = () => {
      console.error('[Video Player] Error:', video.error);
      // Don't alert, just log - the main component will handle errors
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('error', handleError);
    };
  }, [captions, onTimeUpdate]);

  const togglePlay = async () => {
    if (!videoRef.current) return;
    
    try {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        await videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    } catch (error) {
      console.error('[Video Player] Play/pause error:', error);
      // The video may not be ready yet, just log the error
    }
  };

  const handleSeek = (value: number[]) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (value: number[]) => {
    if (!videoRef.current) return;
    const vol = value[0];
    videoRef.current.volume = vol;
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoRef.current.requestFullscreen();
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Calculate search result positions on timeline
  const searchMarkers = searchResults.map(result => ({
    position: (result.caption.timestamp / duration) * 100,
    caption: result.caption,
  }));

  return (
    <div className="relative bg-black overflow-hidden aspect-video rounded-3xl">
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain"
        onClick={togglePlay}
        crossOrigin="anonymous"
        playsInline
        preload="auto"
      />
      
      {/* Top Gradient Overlay */}
      <div 
        className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)',
        }}
      />
      
      {/* Current Caption Overlay - Glassmorphism */}
      {currentCaption && (
        <div className="absolute bottom-24 left-4 pointer-events-none">
          <div 
            className="text-white px-6 py-3 max-w-xl text-left rounded-xl"
            style={{
              border: '1px solid rgba(255, 255, 255, 0.3)',
              background: 'rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            }}
          >
            {currentCaption.text}
          </div>
        </div>
      )}
      
      {/* Loading Overlay */}
      {isGeneratingCaptions && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
          <div className="text-white text-center space-y-3">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/30 border-t-white mx-auto" />
            <p className="text-lg font-medium">Analyzing video...</p>
          </div>
        </div>
      )}

      {/* Minimal Bottom Controls */}
      <div 
        className="absolute bottom-0 left-0 right-0"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
          paddingBottom: '16px',
          paddingTop: '60px',
        }}
      >
        {/* Progress Bar with Search Markers */}
        <div className="relative px-4 mb-3">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="w-full"
          />
          
          {/* Prominent Search Result Markers - Extended Vertically */}
          {searchMarkers.length > 0 && (
            <div className="absolute inset-x-4 pointer-events-none" style={{ top: '-8px', bottom: '-8px', zIndex: 10 }}>
              {searchMarkers.map((marker, i) => (
                <div
                  key={i}
                  className="absolute h-full"
                  style={{ left: `${marker.position}%`, transform: 'translateX(-50%)' }}
                  title={marker.caption.text}
                >
                  {/* Vertical marker line extending beyond slider */}
                  <div className="w-1 h-full bg-yellow-400 shadow-xl rounded-full" style={{ boxShadow: '0 0 8px rgba(250, 204, 21, 0.8)' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Control Buttons Row */}
        <div className="px-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={togglePlay}
              className="text-white hover:text-white/80 transition-colors"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>
            
            <span className="text-sm text-white font-medium tabular-nums">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleMute}
              className="text-white hover:text-white/80 transition-colors"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            
            <Slider
              value={[isMuted ? 0 : volume]}
              max={1}
              step={0.1}
              onValueChange={handleVolumeChange}
              className="w-20"
            />
            
            <button
              onClick={toggleFullscreen}
              className="text-white hover:text-white/80 transition-colors"
            >
              <Maximize className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


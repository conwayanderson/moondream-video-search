"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import type { AnnotationJob } from "./types";

interface AnnotateTabProps {
  onAnnotate: (prompt: string, frequency: number) => void;
  annotationJobs: AnnotationJob[];
}

export function AnnotateTab({ onAnnotate, annotationJobs }: AnnotateTabProps) {
  const [prompt, setPrompt] = useState("");
  const [frequency, setFrequency] = useState("1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    onAnnotate(prompt, parseFloat(frequency));
    setPrompt("");
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="prompt">Query Prompt</Label>
          <Input
            id="prompt"
            placeholder="e.g., Is there a person in this frame?"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            This query will run across the entire video at your chosen frequency
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="frequency">Sampling Frequency</Label>
          <Select value={frequency} onValueChange={setFrequency}>
            <SelectTrigger id="frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.5">Every 2 seconds</SelectItem>
              <SelectItem value="1">Every 1 second (default)</SelectItem>
              <SelectItem value="2">2 times per second</SelectItem>
              <SelectItem value="5">5 times per second</SelectItem>
              <SelectItem value="10">10 times per second</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Higher frequencies provide more detailed analysis but take longer to process
          </p>
        </div>

        <Button type="submit" disabled={!prompt.trim()} className="w-full">
          <Sparkles className="h-4 w-4 mr-2" />
          Run Analysis
        </Button>
      </form>

      {annotationJobs.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Annotation Jobs</h3>
          
          <ScrollArea className="h-[300px] rounded-md border p-4">
            <div className="space-y-4">
              {annotationJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-4 rounded-lg bg-accent/50 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{job.prompt}</p>
                      <p className="text-xs text-muted-foreground">
                        Frequency: {job.frequency}x per second
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {job.status === 'processing' && (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      )}
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          job.status === 'completed'
                            ? 'bg-green-500/20 text-green-700 dark:text-green-400'
                            : job.status === 'failed'
                            ? 'bg-red-500/20 text-red-700 dark:text-red-400'
                            : job.status === 'processing'
                            ? 'bg-blue-500/20 text-blue-700 dark:text-blue-400'
                            : 'bg-gray-500/20 text-gray-700 dark:text-gray-400'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                  </div>

                  {job.status === 'processing' && (
                    <Progress value={job.progress} className="h-1" />
                  )}

                  {job.status === 'completed' && job.results.length > 0 && (
                    <div className="space-y-2 pt-2 border-t">
                      <p className="text-xs font-medium">
                        Results ({job.results.length} frames analyzed)
                      </p>
                      <ScrollArea className="h-[120px]">
                        <div className="space-y-2">
                          {job.results.slice(0, 5).map((result, i) => (
                            <div
                              key={i}
                              className="text-xs p-2 rounded bg-background"
                            >
                              <span className="font-mono text-primary">
                                {formatTime(result.timestamp)}
                              </span>
                              : {result.text}
                            </div>
                          ))}
                          {job.results.length > 5 && (
                            <p className="text-xs text-muted-foreground text-center">
                              + {job.results.length - 5} more results
                            </p>
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}


import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, readFile, rm } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 minutes

export async function POST(request: NextRequest) {
  const tempDir = join("/tmp", `video-${Date.now()}`);
  
  try {
    // Create temp directory
    await mkdir(tempDir, { recursive: true });

    // Get uploaded file
    const formData = await request.formData();
    const file = formData.get("video") as File;
    
    if (!file) {
      return NextResponse.json({ error: "No video file provided" }, { status: 400 });
    }

    console.log(`[Video Process] Processing ${file.name}, size: ${(file.size / 1024 / 1024).toFixed(2)}MB`);

    // Write uploaded file
    const inputPath = join(tempDir, "input" + getFileExtension(file.name));
    const arrayBuffer = await file.arrayBuffer();
    await writeFile(inputPath, Buffer.from(arrayBuffer));

    // Convert to H.264 MP4 (browser-compatible)
    const convertedPath = join(tempDir, "converted.mp4");
    console.log("[Video Process] Converting to H.264 MP4...");
    
    await execAsync(
      `ffmpeg -i "${inputPath}" -c:v libx264 -preset fast -crf 23 -c:a aac -b:a 128k -movflags +faststart "${convertedPath}"`,
      { maxBuffer: 50 * 1024 * 1024 } // 50MB buffer
    );

    // Get video duration
    const { stdout: durationOutput } = await execAsync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${convertedPath}"`
    );
    const duration = parseFloat(durationOutput.trim());
    
    console.log(`[Video Process] Video duration: ${duration.toFixed(2)}s`);

    // Extract frames at EXACT 1-second intervals
    const framesDir = join(tempDir, "frames");
    await mkdir(framesDir, { recursive: true });
    
    const totalFrames = Math.min(Math.floor(duration), 20); // Max 20 frames
    console.log(`[Video Process] Extracting ${totalFrames} frames at exact timestamps...`);
    
    // Extract frames at precise timestamps instead of using fps filter
    const frames: Array<{ timestamp: number; base64: string; index: number }> = [];
    
    for (let i = 0; i < totalFrames; i++) {
      const timestamp = i; // Exact second: 0, 1, 2, 3...
      const framePath = join(framesDir, `frame_${String(i).padStart(3, '0')}.jpg`);
      
      // Extract single frame at exact timestamp
      await execAsync(
        `ffmpeg -ss ${timestamp} -i "${convertedPath}" -vf "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease" -frames:v 1 -q:v 2 "${framePath}"`,
        { maxBuffer: 50 * 1024 * 1024 }
      );
      
      if (existsSync(framePath)) {
        const frameBuffer = await readFile(framePath);
        const base64 = `data:image/jpeg;base64,${frameBuffer.toString('base64')}`;
        
        console.log(`[Video Process] Extracted frame ${i} at timestamp ${timestamp}s`);
        
        frames.push({
          timestamp,
          base64,
          index: i
        });
      }
    }

    console.log(`[Video Process] Successfully extracted ${frames.length} frames`);

    // Read converted video as buffer
    const convertedBuffer = await readFile(convertedPath);
    const videoBase64 = convertedBuffer.toString('base64');

    // Cleanup temp directory
    await rm(tempDir, { recursive: true, force: true });

    return NextResponse.json({
      success: true,
      video: {
        base64: `data:video/mp4;base64,${videoBase64}`,
        duration,
        size: convertedBuffer.length
      },
      frames,
      totalFrames: frames.length
    });

  } catch (error) {
    console.error("[Video Process] Error:", error);
    
    // Cleanup on error
    if (existsSync(tempDir)) {
      await rm(tempDir, { recursive: true, force: true });
    }

    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to process video", details: errorMessage },
      { status: 500 }
    );
  }
}

function getFileExtension(filename: string): string {
  const match = filename.match(/\.[^.]+$/);
  return match ? match[0] : ".mp4";
}


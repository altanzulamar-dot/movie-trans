/**
 * yt-dlp Download Service
 * 
 * This service handles audio/video downloads from YouTube, Vimeo, and other platforms.
 * It uses yt-dlp when available, with graceful fallback to simulation for development.
 * 
 * Production Setup:
 * 1. Install yt-dlp: pip install yt-dlp (or apt install yt-dlp)
 * 2. Ensure ffmpeg is installed for audio extraction
 * 3. Set DOWNLOADS_DIR env var if needed (defaults to /tmp/dubbing-downloads)
 * 
 * The service is designed to be stateless and can be moved to a separate microservice.
 */

import { exec } from 'child_process'
import { promisify } from 'util'
import { existsSync, mkdirSync, unlinkSync } from 'fs'
import path from 'path'

const execAsync = promisify(exec)

// Configuration - can be overridden via environment variables
const DOWNLOADS_DIR = process.env.DOWNLOADS_DIR || '/tmp/dubbing-downloads'
const YTDLP_TIMEOUT = parseInt(process.env.YTDLP_TIMEOUT || '180000', 10) // 3 min default

// Ensure downloads directory exists
try {
  if (!existsSync(DOWNLOADS_DIR)) {
    mkdirSync(DOWNLOADS_DIR, { recursive: true })
  }
} catch (error) {
  console.warn('[ytdlp-service] Could not create downloads directory:', error)
}

export interface DownloadResult {
  success: boolean
  filePath?: string
  title?: string
  duration?: number
  warning?: string
  error?: string
  simulated: boolean
}

export interface DownloadOptions {
  format?: 'mp3' | 'wav' | 'm4a'
  quality?: 'best' | 'medium' | 'low'
  maxDuration?: number // seconds
}

/**
 * Check if yt-dlp is available on the system
 */
export async function isYtDlpAvailable(): Promise<boolean> {
  try {
    await execAsync('which yt-dlp')
    return true
  } catch {
    return false
  }
}

/**
 * Check if URL is a YouTube or supported video URL
 */
export function isVideoUrl(url: string): boolean {
  const patterns = [
    /youtube\.com\/watch\?v=/,
    /youtu\.be\//,
    /youtube\.com\/shorts\//,
    /vimeo\.com\//,
    /dailymotion\.com\//,
    /twitch\.tv\//,
  ]
  return patterns.some((pattern) => pattern.test(url))
}

/**
 * Extract video ID from YouTube URL for naming
 */
function extractVideoId(url: string): string {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/shorts\/([^?]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return Date.now().toString()
}

/**
 * Download audio from URL using yt-dlp
 * Falls back to simulation if yt-dlp is not available
 */
export async function downloadAudio(
  url: string,
  jobId: string,
  onProgress?: (message: string) => void,
  options: DownloadOptions = {}
): Promise<DownloadResult> {
  const { format = 'mp3', quality = 'best' } = options
  const available = await isYtDlpAvailable()

  if (!available) {
    onProgress?.('yt-dlp not available - using simulation mode')
    await sleep(2500) // Simulate realistic download time
    
    let hostname = 'unknown'
    try {
      hostname = new URL(url).hostname.replace('www.', '')
    } catch {}
    
    return {
      success: true,
      title: `Video from ${hostname}`,
      warning: `yt-dlp is not installed on this server. Running in simulation mode. To enable real YouTube/Vimeo downloads, install yt-dlp: "pip install yt-dlp" and ensure ffmpeg is available.`,
      simulated: true,
    }
  }

  try {
    const videoId = extractVideoId(url)
    const outputTemplate = path.join(DOWNLOADS_DIR, `${jobId}-${videoId}.%(ext)s`)
    
    onProgress?.('Connecting to video source...')

    // Build yt-dlp command with production-ready options
    const qualityMap = { best: '0', medium: '5', low: '9' }
    const args = [
      'yt-dlp',
      '--extract-audio',
      '--audio-format', format,
      '--audio-quality', qualityMap[quality],
      '--output', `"${outputTemplate}"`,
      '--no-playlist',
      '--no-warnings',
      '--print', '%(title)s',
      '--restrict-filenames', // Safe filenames
      '--no-overwrites',
      `"${url}"`,
    ]

    onProgress?.('Downloading and extracting audio...')
    const { stdout } = await execAsync(args.join(' '), { timeout: YTDLP_TIMEOUT })
    
    const title = stdout.trim().split('\n').pop() || 'Downloaded Video'
    const finalPath = outputTemplate.replace('%(ext)s', format)

    onProgress?.('Download complete')

    return {
      success: true,
      filePath: finalPath,
      title,
      simulated: false,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Download failed'
    
    // Provide helpful error messages
    let userError = 'Failed to download video'
    if (errorMessage.includes('Video unavailable')) {
      userError = 'This video is unavailable or private'
    } else if (errorMessage.includes('age')) {
      userError = 'This video requires age verification'
    } else if (errorMessage.includes('copyright')) {
      userError = 'This video is blocked due to copyright'
    } else if (errorMessage.includes('timeout')) {
      userError = 'Download timed out. Try a shorter video.'
    }
    
    return {
      success: false,
      error: userError,
      simulated: false,
    }
  }
}

/**
 * Clean up downloaded files for a job
 * Call this after processing is complete or on error
 */
export async function cleanupDownload(jobId: string): Promise<void> {
  try {
    const { readdirSync } = await import('fs')
    const files = readdirSync(DOWNLOADS_DIR)
    for (const file of files) {
      if (file.startsWith(jobId)) {
        unlinkSync(path.join(DOWNLOADS_DIR, file))
      }
    }
  } catch {
    // Ignore cleanup errors
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

'use client'

import { useState, useEffect, useCallback } from 'react'
import { VideoUpload } from '@/components/video-upload'
import { ProcessingStatus } from '@/components/processing-status'
import { TranscriptView } from '@/components/transcript-view'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'
import type { ProcessingJob } from '@/lib/types'

type AppState = 'upload' | 'processing' | 'completed'

export default function Home() {
  const [appState, setAppState] = useState<AppState>('upload')
  const [currentJob, setCurrentJob] = useState<ProcessingJob | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const pollJobStatus = useCallback(async (jobId: string) => {
    try {
      const response = await fetch(`/api/status/${jobId}`)
      if (!response.ok) return

      const job: ProcessingJob = await response.json()
      setCurrentJob(job)

      if (job.status === 'completed') {
        setAppState('completed')
      } else if (job.status === 'error') {
        setAppState('upload')
        setIsUploading(false)
      }
    } catch (error) {
      console.error('Failed to fetch job status:', error)
    }
  }, [])

  useEffect(() => {
    if (appState !== 'processing' || !currentJob) return

    const interval = setInterval(() => {
      pollJobStatus(currentJob.id)
    }, 500)

    return () => clearInterval(interval)
  }, [appState, currentJob, pollJobStatus])

  const handleFileUpload = async (file: File) => {
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('media', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Upload failed')
      }

      const { jobId } = await response.json()

      setCurrentJob({
        id: jobId,
        status: 'uploading',
        progress: 0,
        sourceName: file.name,
        sourceType: 'file',
        transcript: [],
        createdAt: Date.now(),
      })
      setAppState('processing')
    } catch (error) {
      console.error('Upload error:', error)
      alert(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleUrlSubmit = async (url: string) => {
    setIsUploading(true)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Processing failed')
      }

      const { jobId } = await response.json()

      setCurrentJob({
        id: jobId,
        status: 'downloading',
        progress: 0,
        sourceName: url,
        sourceType: 'url',
        transcript: [],
        createdAt: Date.now(),
      })
      setAppState('processing')
    } catch (error) {
      console.error('URL submission error:', error)
      alert(error instanceof Error ? error.message : 'Processing failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleReset = () => {
    setAppState('upload')
    setCurrentJob(null)
    setIsUploading(false)
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Mongolian Video Dubbing
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Upload a video to extract audio, generate transcripts, and translate to Mongolian.
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {appState === 'upload' && (
            <VideoUpload 
              onFileUpload={handleFileUpload} 
              onUrlSubmit={handleUrlSubmit} 
              isProcessing={isUploading} 
            />
          )}

          {appState === 'processing' && currentJob && (
            <ProcessingStatus job={currentJob} />
          )}

          {appState === 'completed' && currentJob && (
            <>
              <TranscriptView
                segments={currentJob.transcript}
                sourceName={currentJob.sourceName}
              />
              <div className="flex justify-center">
                <Button variant="outline" onClick={handleReset} className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Process Another Video
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

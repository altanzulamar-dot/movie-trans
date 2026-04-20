'use client'

import { useState, useCallback, useEffect } from 'react'
import { Upload, Link, FileVideo, X, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface VideoUploadProps {
  onFileUpload: (file: File) => void
  onUrlSubmit: (url: string) => void
  isProcessing: boolean
}

interface SystemStatus {
  ytdlp: { available: boolean; message: string }
}

export function VideoUpload({ onFileUpload, onUrlSubmit, isProcessing }: VideoUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null)

  useEffect(() => {
    fetch('/api/system/status')
      .then(res => res.json())
      .then(data => setSystemStatus(data))
      .catch(() => {})
  }, [])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const file = e.dataTransfer.files?.[0]
    if (file && (file.type.startsWith('video/') || file.type.startsWith('audio/'))) {
      setSelectedFile(file)
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }, [])

  const handleFileSubmit = () => {
    if (selectedFile) {
      onFileUpload(selectedFile)
    }
  }

  const handleUrlSubmit = () => {
    if (url.trim()) {
      onUrlSubmit(url.trim())
    }
  }

  const clearFile = () => {
    setSelectedFile(null)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const isValidUrl = (str: string) => {
    try {
      new URL(str)
      return true
    } catch {
      return false
    }
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <Tabs defaultValue="file" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="file" className="gap-2">
            <Upload className="h-4 w-4" />
            Upload File
          </TabsTrigger>
          <TabsTrigger value="url" className="gap-2">
            <Link className="h-4 w-4" />
            Paste URL
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file">
          {!selectedFile ? (
            <Card
              className={`border-2 border-dashed transition-colors ${
                dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <CardContent className="flex flex-col items-center justify-center py-12 px-6">
                <div className="rounded-full bg-muted p-4 mb-4">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium mb-2">Drop your file here</p>
                <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
                <input
                  type="file"
                  accept="video/*,audio/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="media-input"
                />
                <label htmlFor="media-input">
                  <Button variant="outline" asChild>
                    <span>Select File</span>
                  </Button>
                </label>
                <p className="text-xs text-muted-foreground mt-4">
                  Supports video (MP4, WebM, MOV) and audio (MP3, WAV, M4A)
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-muted p-3">
                    <FileVideo className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  {!isProcessing && (
                    <Button variant="ghost" size="icon" onClick={clearFile}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="mt-4 flex gap-3">
                  <Button
                    onClick={handleFileSubmit}
                    disabled={isProcessing}
                    className="flex-1"
                  >
                    {isProcessing ? 'Processing...' : 'Start Processing'}
                  </Button>
                  {!isProcessing && (
                    <Button variant="outline" onClick={clearFile}>
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="url">
          <Card>
            <CardContent className="py-6">
              <div className="space-y-4">
                {systemStatus && !systemStatus.ytdlp.available && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-400 dark:border-amber-600 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                      <span className="font-semibold text-sm text-amber-800 dark:text-amber-400">
                        Simulation Mode Active
                      </span>
                    </div>
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      yt-dlp is not installed. YouTube/Vimeo downloads will be simulated. 
                      Install yt-dlp on your server for real downloads.
                    </p>
                  </div>
                )}
                <div className="space-y-2">
                  <label htmlFor="url-input" className="text-sm font-medium">
                    Media URL
                  </label>
                  <Input
                    id="url-input"
                    type="url"
                    placeholder="https://youtube.com/watch?v=... or direct media link"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-muted-foreground">
                    Supports YouTube, Vimeo, and direct video/audio URLs
                  </p>
                </div>
                <Button
                  onClick={handleUrlSubmit}
                  disabled={isProcessing || !url.trim() || !isValidUrl(url)}
                  className="w-full"
                >
                  {isProcessing ? 'Processing...' : 'Process URL'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

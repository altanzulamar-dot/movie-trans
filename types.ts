export interface TranscriptSegment {
  id: string
  startTime: number
  endTime: number
  originalText: string
  translatedText: string
}

export interface ProcessingJob {
  id: string
  status: 'uploading' | 'downloading' | 'extracting_audio' | 'transcribing' | 'translating' | 'completed' | 'error'
  progress: number
  sourceName: string
  sourceType: 'file' | 'url'
  transcript: TranscriptSegment[]
  error?: string
  warning?: string
  audioFilePath?: string
  createdAt: number
}

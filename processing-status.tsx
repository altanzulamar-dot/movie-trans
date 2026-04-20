'use client'

import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, CheckCircle2, Circle, Loader2, XCircle } from 'lucide-react'
import type { ProcessingJob } from '@/lib/types'

interface ProcessingStatusProps {
  job: ProcessingJob
}

const FILE_STAGES = [
  { key: 'uploading', label: 'Uploading file' },
  { key: 'extracting_audio', label: 'Extracting audio' },
  { key: 'transcribing', label: 'Transcribing (Whisper)' },
  { key: 'translating', label: 'Translating to Mongolian' },
  { key: 'completed', label: 'Complete' },
] as const

const URL_STAGES = [
  { key: 'downloading', label: 'Downloading media' },
  { key: 'extracting_audio', label: 'Extracting audio' },
  { key: 'transcribing', label: 'Transcribing (Whisper)' },
  { key: 'translating', label: 'Translating to Mongolian' },
  { key: 'completed', label: 'Complete' },
] as const

export function ProcessingStatus({ job }: ProcessingStatusProps) {
  const stages = job.sourceType === 'url' ? URL_STAGES : FILE_STAGES
  const currentStageIndex = stages.findIndex((s) => s.key === job.status)

  return (
    <Card className="w-full max-w-xl mx-auto">
      <CardHeader>
        <CardTitle className="text-lg truncate">Processing: {job.sourceName}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {job.status === 'error' && job.error && (
          <div className="flex items-start gap-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div className="text-sm text-destructive">{job.error}</div>
          </div>
        )}

        {job.warning && (
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-400 dark:border-amber-600 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500" />
              <span className="font-semibold text-amber-800 dark:text-amber-400">Simulation Mode</span>
            </div>
            <p className="text-sm text-amber-700 dark:text-amber-300 leading-relaxed">{job.warning}</p>
            <p className="text-xs text-amber-600/80 dark:text-amber-400/70 mt-2">
              The transcription and translation steps will still run with mock data.
            </p>
          </div>
        )}

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{job.progress}%</span>
          </div>
          <Progress value={job.progress} className="h-2" />
        </div>

        <div className="space-y-3">
          {stages.map((stage, index) => {
            const isComplete = index < currentStageIndex
            const isCurrent = index === currentStageIndex && job.status !== 'completed'
            const isPending = index > currentStageIndex

            return (
              <div key={stage.key} className="flex items-center gap-3">
                {isComplete || job.status === 'completed' ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : isCurrent ? (
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground/40" />
                )}
                <span
                  className={
                    isComplete || job.status === 'completed'
                      ? 'text-foreground'
                      : isCurrent
                        ? 'text-foreground font-medium'
                        : 'text-muted-foreground'
                  }
                >
                  {stage.label}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

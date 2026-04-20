'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatTimestamp } from '@/lib/mock-services'
import type { TranscriptSegment } from '@/lib/types'

interface TranscriptViewProps {
  segments: TranscriptSegment[]
  sourceName: string
}

export function TranscriptView({ segments, sourceName }: TranscriptViewProps) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Transcript Ready</h2>
        <p className="text-muted-foreground mt-1 truncate max-w-lg mx-auto">{sourceName}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Original Text Column */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Original (English)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {segments.map((segment) => (
              <div key={segment.id} className="space-y-1">
                <span className="text-xs font-mono text-muted-foreground">
                  {formatTimestamp(segment.startTime)} - {formatTimestamp(segment.endTime)}
                </span>
                <p className="text-sm leading-relaxed">{segment.originalText}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Mongolian Translation Column */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Mongolian (Монгол)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {segments.map((segment) => (
              <div key={segment.id} className="space-y-1">
                <span className="text-xs font-mono text-muted-foreground">
                  {formatTimestamp(segment.startTime)} - {formatTimestamp(segment.endTime)}
                </span>
                <p className="text-sm leading-relaxed">{segment.translatedText}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Combined View */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Side-by-Side Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {segments.map((segment) => (
              <div key={segment.id} className="py-4 first:pt-0 last:pb-0">
                <span className="text-xs font-mono text-muted-foreground block mb-2">
                  {formatTimestamp(segment.startTime)} - {formatTimestamp(segment.endTime)}
                </span>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Original
                    </span>
                    <p className="text-sm mt-1">{segment.originalText}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Mongolian
                    </span>
                    <p className="text-sm mt-1">{segment.translatedText}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

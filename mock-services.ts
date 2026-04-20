import type { TranscriptSegment } from './types'
import { v4 as uuidv4 } from 'uuid'

// Mock transcript data simulating Whisper output
// Translations are natural, conversational Mongolian - avoiding formal/stiff phrasing
const MOCK_TRANSCRIPT_SEGMENTS = [
  {
    startTime: 0,
    endTime: 4.2,
    originalText: "Hello everyone, welcome to today's presentation.",
    translatedText: "Сайн байцгаана уу, бүгдээрээ! Өнөөдрийн уулзалтад урьсанд баяртай байна.",
  },
  {
    startTime: 4.5,
    endTime: 8.1,
    originalText: "Today we will discuss the future of technology.",
    translatedText: "Өнөөдөр бид технологи цаашид хаашаа явах вэ гэдгийг ярилцъя.",
  },
  {
    startTime: 8.4,
    endTime: 12.8,
    originalText: "Artificial intelligence is changing our world rapidly.",
    translatedText: "Хиймэл оюун ухаан бидний амьдралыг үнэхээр хурдан өөрчилж байна шүү.",
  },
  {
    startTime: 13.0,
    endTime: 17.5,
    originalText: "Let me show you some examples of how this works.",
    translatedText: "За тэгвэл энэ яаж ажилладгийг жишээгээр харуулъя.",
  },
  {
    startTime: 17.8,
    endTime: 22.3,
    originalText: "Machine learning algorithms can process vast amounts of data.",
    translatedText: "Машин сургалт гэж байгаа юм их их мэдээллийг нэг дор боловсруулж чаддаг юм.",
  },
  {
    startTime: 22.6,
    endTime: 27.0,
    originalText: "This enables us to find patterns we never noticed before.",
    translatedText: "Ингэснээр бид өмнө нь анзаараагүй зүйлсийг олж харж чаддаг болдог.",
  },
  {
    startTime: 27.3,
    endTime: 31.5,
    originalText: "The applications are endless, from healthcare to education.",
    translatedText: "Эрүүл мэнд, боловсрол гээд л хаана ч хэрэглэж болно, хязгааргүй юм.",
  },
  {
    startTime: 31.8,
    endTime: 35.2,
    originalText: "Thank you for your attention today.",
    translatedText: "Өнөөдөр сонсож байгаад маш их баярлалаа.",
  },
]

export function generateMockTranscript(): TranscriptSegment[] {
  return MOCK_TRANSCRIPT_SEGMENTS.map((segment) => ({
    id: uuidv4(),
    ...segment,
  }))
}

export function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 100)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
}

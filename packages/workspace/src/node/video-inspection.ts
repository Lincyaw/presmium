import { RequestError } from './errors.ts'

export async function inspectVideo(bytes: Uint8Array, maxDimension: number, maxPixels: number) {
  const { Input, BufferSource, MP4, WEBM } = await import('mediabunny')
  const input = new Input({ formats: [MP4, WEBM], source: new BufferSource(bytes) })
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track) throw new Error()
    const width = await track.getDisplayWidth(), height = await track.getDisplayHeight(), duration = await track.computeDuration()
    if (![width, height].every(n => Number.isSafeInteger(n) && n > 0 && n <= maxDimension) || width * height > maxPixels || !Number.isFinite(duration) || duration <= 0) throw new Error()
    const extension = await input.getFormat() === MP4 ? 'mp4' : 'webm'
    return { kind: 'video' as const, extension, mediaType: `video/${extension}`, dimensions: { width, height } }
  } catch { throw new RequestError(422, 'document-video-format') }
  finally { input.dispose() }
}

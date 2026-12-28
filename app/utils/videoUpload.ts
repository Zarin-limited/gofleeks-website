/**
 * Audition videos go from the browser straight to storage, in parts. The site's server only
 * asks the API for the part links and tells it when the parts are in, so a 100 MB video never
 * passes through this site. A part that fails on weak mobile data is tried again on its own.
 */
export const VIDEO_MAX_SECONDS = 90
export const VIDEO_MAX_BYTES = 100 * 1024 * 1024
export const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp'] as const
export const VIDEO_ACCEPT = 'video/mp4,video/quicktime,video/webm,video/3gpp,.mp4,.mov,.webm,.3gp'
const BY_EXTENSION: Record<string, (typeof VIDEO_TYPES)[number]> = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', '3gp': 'video/3gpp' }

/** The file's video type, from the browser or (when it gives none) the file name. */
export function videoTypeOf(file: File): (typeof VIDEO_TYPES)[number] | null {
  if ((VIDEO_TYPES as readonly string[]).includes(file.type)) return file.type as (typeof VIDEO_TYPES)[number]
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return BY_EXTENSION[ext] ?? null
}

/** The video's length in seconds, read by the browser, or null if it can't read the file. */
export function videoSeconds(file: File, timeoutMs = 15_000): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    let done = false
    const end = (s: number | null) => {
      if (done) return
      done = true
      URL.revokeObjectURL(url)
      v.removeAttribute('src')
      resolve(s)
    }
    const timer = setTimeout(() => end(null), timeoutMs)
    v.preload = 'metadata'
    v.muted = true
    v.onloadedmetadata = () => {
      clearTimeout(timer)
      end(Number.isFinite(v.duration) && v.duration > 0 ? v.duration : null)
    }
    v.onerror = () => {
      clearTimeout(timer)
      end(null)
    }
    v.src = url
  })
}

/** 80 seconds as "1:20". */
export const clockOf = (s: number) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`

export class UploadError extends Error {}

const wait = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
  const t = setTimeout(resolve, ms)
  signal?.addEventListener('abort', () => { clearTimeout(t); reject(new DOMException('aborted', 'AbortError')) }, { once: true })
})

/** One part, with upload progress. Resolves when storage accepted it. */
function putPart(url: string, body: Blob, onBytes: (n: number) => void, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.upload.onprogress = (e) => onBytes(e.loaded)
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new UploadError(`part ${xhr.status}`)))
    xhr.onerror = () => reject(new UploadError('network'))
    xhr.ontimeout = () => reject(new UploadError('timeout'))
    // Long enough for 8 MB on slow mobile data, short enough to notice a stalled connection.
    xhr.timeout = 10 * 60_000
    signal?.addEventListener('abort', () => xhr.abort(), { once: true })
    xhr.onabort = () => reject(new DOMException('aborted', 'AbortError'))
    xhr.send(body)
  })
}

interface Started { videoId: string, partBytes: number, urls: string[] }

/**
 * Uploads the whole file: asks for the part links, sends two parts at a time (each tried up to
 * 5 times, waiting longer each time), then asks the API to join them. Returns the video's id.
 */
export async function uploadVideo(opts: {
  eventId: string
  kind: 'audition' | 'intro'
  file: File
  type: (typeof VIDEO_TYPES)[number]
  seconds: number
  onProgress: (fraction: number) => void
  signal?: AbortSignal
}): Promise<string> {
  const { eventId, kind, file, type, seconds, onProgress, signal } = opts
  const start = await $fetch<Started>(`/api/events/${eventId}/videos`, {
    method: 'POST',
    body: { kind, type, size: file.size, seconds: Math.round(seconds * 10) / 10 },
    signal,
  })
  const sent = new Array<number>(start.urls.length).fill(0)
  const report = () => onProgress(Math.min(0.99, sent.reduce((a, b) => a + b, 0) / file.size))
  let next = 0
  const worker = async () => {
    while (next < start.urls.length) {
      const i = next++
      const part = file.slice(i * start.partBytes, Math.min(file.size, (i + 1) * start.partBytes))
      for (let attempt = 1; ; attempt++) {
        try {
          await putPart(start.urls[i]!, part, (n) => { sent[i] = n; report() }, signal)
          sent[i] = part.size
          report()
          break
        }
        catch (err) {
          if ((err as Error).name === 'AbortError' || attempt >= 5) throw err
          sent[i] = 0
          report()
          await wait(2000 * attempt * attempt, signal)
        }
      }
    }
  }
  await Promise.all([worker(), worker()])
  await $fetch(`/api/events/${eventId}/videos/${start.videoId}/finish`, { method: 'POST', body: {}, signal })
  onProgress(1)
  return start.videoId
}

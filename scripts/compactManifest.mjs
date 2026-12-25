/**
 * The clip manifest as the web build ships it a second time, dist/audio/clips.json: only what the app and the service
 * worker read. manifest.json names each clip's file (always `<key>.mp3`), voice (already hashed into the key) and first
 * source, 2.9 MB of it; here the keys are one string and the durations one list in the same order.
 *   { version, styleVersion, generatedAt, src: { source: clips }, k: 'key key …', d: [ms, …], eng?: [Kokoro keys] }
 * version / styleVersion / generatedAt stay as they are: the worker names its clip cache after them, and the two files
 * must name the same one. Throws when an entry's file is not `<key>.mp3`: the short form could not say so.
 */
export function compactAudioManifest(manifest) {
  const keys = []
  const d = []
  const src = {}
  const eng = []
  for (const [key, entry] of Object.entries(manifest.clips)) {
    const e = typeof entry === 'string' ? { f: entry } : entry
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(key) || e?.f !== `${key}.mp3`) throw new Error(`audio/manifest.json: clip "${key}" is not "${key}.mp3", clips.json cannot list it`)
    keys.push(key)
    d.push(Number.isFinite(e.d) && e.d > 0 ? e.d : 0)
    if (typeof e.src === 'string') src[e.src] = (src[e.src] ?? 0) + 1
    if (e.eng === 'kokoro') eng.push(key)
  }
  const { version, styleVersion, generatedAt } = manifest
  return { version, styleVersion, generatedAt, src, k: keys.join(' '), d, ...(eng.length ? { eng } : {}) }
}

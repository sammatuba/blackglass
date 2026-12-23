// Runs inside the service worker. Safari only plays sound and video that arrives in the
// pieces it asked for, and the offline copy would otherwise hand it the whole file.
self.addEventListener('fetch', (event) => {
  const range = event.request.headers.get('range')
  if (!range || !/\.(mp3|webm|mp4)$/.test(new URL(event.request.url).pathname)) return
  event.stopImmediatePropagation()
  event.respondWith(piece(event.request, range))
})

async function piece(request, range) {
  const saved = await caches.match(request.url, { ignoreSearch: true, ignoreVary: true })
  if (!saved) return fetch(request)
  const file = await saved.blob()
  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(range) || []
  // "bytes=-500" means the last 500.
  const from = first ? Number(first) : last ? Math.max(0, file.size - Number(last)) : 0
  const to = first && last ? Math.min(Number(last), file.size - 1) : file.size - 1
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${file.size}` } })
  return new Response(file.slice(from, to + 1), {
    status: 206,
    headers: {
      'Content-Type': saved.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(to - from + 1),
      'Content-Range': `bytes ${from}-${to}/${file.size}`,
      'Accept-Ranges': 'bytes',
    },
  })
}

// LifeHub - 最简 PWA Service Worker
// 策略：网络优先，失败时回退到缓存
// 仅做静态资源的离线兜底，不做复杂的预缓存

const CACHE_NAME = 'lifehub-v1'

// 安装时跳过预缓存（Vite 输出有 hash 文件名，每次都变）
// 这里采用运行时缓存策略：访问到的资源就缓存一份
self.addEventListener('install', (event) => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  // 清理旧缓存
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  // 只处理同源请求
  if (url.origin !== self.location.origin) return

  // 网络优先，失败时回退缓存
  event.respondWith(
    fetch(request)
      .then((response) => {
        // 把成功响应复制一份存入缓存
        const clone = response.clone()
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {})
        return response
      })
      .catch(() => caches.match(request).then((cached) => cached || Response.error()))
  )
})
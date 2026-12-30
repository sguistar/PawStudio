// Wait until this page is controlled, then populate only this build's asset list.
export async function cacheApp() {
  const service = navigator.serviceWorker
  const registration = await service.register(import.meta.env.BASE_URL+'sw.js')
  if (!service.controller) {
    await new Promise<void>((resolve, reject) => {
      service.addEventListener('controllerchange', () => resolve(), { once: true })
      const worker = registration.installing
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant') reject(new Error('离线服务未能安装'))
      })
    })
  }
  const {version, files} = await new Promise<{version:string; files:string[]}>((resolve) => {
    const channel = new MessageChannel()
    channel.port1.onmessage = ({data}) => {
      channel.port1.close()
      resolve(data)
    }
    service.controller!.postMessage('offline-files', [channel.port2])
  })
  // A cache can be evicted during first activation. Check a newly opened handle.
  async function missing() {
    const cache = await caches.open(version)
    const paths = new Set((await cache.keys()).map(item => new URL(item.url).pathname))
    return files.filter(path => !paths.has(path))
  }
  let pending = await missing()
  for (let attempt = 0; pending.length && attempt < 2; attempt++) {
    const cache = await caches.open(version)
    await cache.addAll(pending)
    pending = await missing()
  }
  return pending.length === 0
}

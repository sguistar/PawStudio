import { openSession } from './onnxSession'
import { preprocess } from './preprocess'

async function init() {
  const session = await openSession(progress => self.postMessage({type:'progress', progress}))
  self.onmessage = async ({ data: { id, file } }) => {
    const start = performance.now()
    let data
    try { data = await preprocess(file) }
    catch { self.postMessage({ type: 'decode', id }); return }
    try {
      const {pixels, thumbnail, scene} = data
      const result = await session.run(pixels)
      self.postMessage({type:'result', id, thumbnail, scene, ...result, totalMs: performance.now() - start},
        {transfer: [thumbnail.data.buffer, scene.heat.data.buffer]})
    } catch { self.postMessage({type:'failed'}) }
  }
  self.postMessage({type:'ready', engine: session.engine()})
}
init().catch(() => self.postMessage({type:'failed'}))

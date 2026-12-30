import * as ort from 'onnxruntime-web/webgpu'


ort.env.wasm.numThreads = 1

ort.env.logLevel = 'error'
export type Engine = 'WebGPU + WASM' | 'WASM'

async function loadRuntime() {
  const response = await fetch(__WASM_URL__)
  if (!response.ok || !response.body) throw Error('Runtime unavailable')
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  ort.env.wasm.wasmBinary = await new Response(stream).arrayBuffer()
}

async function loadModel(progress: (pct: number) => void) {
  const response = await fetch(__MODEL__.path)
  if (!response.ok || !response.body) throw Error('模型不可用')
  const bytes = new Uint8Array(__MODEL__.bytes)
  let loaded = 0, last = 0
  const reader = response.body.getReader()
  while (true) {
    const {done, value} = await reader.read()
    if (done) break
    bytes.set(value, loaded)
    loaded += value.length
    const pct = Math.floor(loaded * 90 / bytes.length)
    if (pct > last) progress(last = pct)
  }
  return bytes
}

export async function openSession(progress: (pct: number) => void) {
  const [bytes] = await Promise.all([loadModel(progress), loadRuntime()])
  const create = (gpu: boolean) => ort.InferenceSession.create(bytes, {
    logSeverityLevel: 3,
    executionProviders: gpu ? ['webgpu', 'wasm'] : ['wasm']
  })
  let gpu = false
  if (navigator.gpu) {
    const adapter = await navigator.gpu.requestAdapter().catch(() => null)
    gpu = !!adapter && !adapter.info?.isFallbackAdapter
    if (gpu) ort.env.webgpu.adapter = adapter!
  }
  let session: ort.InferenceSession
  async function fallback() {
    gpu = false
    session = await create(false)
  }
  try { session = await create(gpu) }
  catch (error) { if (!gpu) throw error; await fallback() }
  const engine = (): Engine => gpu ? 'WebGPU + WASM' : 'WASM'
  async function run(data: Float32Array) {
    const inputs = {images: new ort.Tensor('float32', data, [1,3,__MODEL__.side,__MODEL__.side])}
    const start = performance.now()
    let out
    try { out = await session.run(inputs) }
    catch (error) {
      if (!gpu) throw error
      await session.release().catch(() => {})
      await fallback()
      out = await session.run(inputs)
    }
    const result = {
      score: Number(out.score.data[0]), pet: Number(out.pet_probability.data[0]),
      attrs: Array.from(out.attributes.data as Float32Array),
      ms: performance.now() - start, engine: engine()
    }
    Object.values(out).forEach(t => t.dispose())
    return result
  }
  progress(95)
  await run(new Float32Array(3 * __MODEL__.side ** 2))
  return {run, engine}
}

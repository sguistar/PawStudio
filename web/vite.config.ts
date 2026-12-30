import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { readFileSync, copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { createRequire } from 'node:module'

const from = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const experiment = '../outputs/pawpularity/'
const manifest = JSON.parse(readFileSync(from(experiment + 'manifest.json'), 'utf8'))
const gate = JSON.parse(readFileSync(from('src/ai/gate.json'), 'utf8'))
const model = 'pawstudio_multitask_int8.onnx'
const digest = createHash('sha256').update(readFileSync(from(experiment + model))).digest('hex')
if (manifest.data !== 'pawpularity' || manifest.sha256 !== digest || gate.model !== digest || manifest.status === 'FAILED')
  throw Error('请使用已验收的 Pawpularity 模型与对应 manifest。')
mkdirSync(from('public/models'), {recursive:true})
copyFileSync(from(experiment + model), from('public/models/' + model))

// Keep each static asset under 25 MiB. ORT receives the expanded bytes in a worker.
const resolve = createRequire(import.meta.url).resolve
const wasm = readFileSync(resolve('onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm'))
const compressed = gzipSync(wasm, {level: 7})
const runtime = 'assets/runtime-' + createHash('sha256').update(compressed).digest('hex').slice(0,12) + '.bin'
const fontNames = ['@fontsource/barlow-condensed', '@fontsource/bodoni-moda', '@fontsource/caveat',
  '@fontsource-variable/bricolage-grotesque']
const notices = [
  readFileSync(from('../LICENSE'),'utf8'),
  'ONNX Runtime Web, MIT, Copyright (c) Microsoft Corporation. https://github.com/microsoft/onnxruntime',
  'MobileNetV3 Small · timm/mobilenetv3_small_100.lamb_in1k · Apache-2.0',
  'Samples from Unsplash · https://unsplash.com/license',
  ...['1552053831-71594a27632d','1573865526739-10659fec78a5','1514888286974-6c03e2ca1dba',
    '1587300003388-59208cc962cb'].map(id=>'https://images.unsplash.com/photo-'+id),
  ...fontNames.map(name=>name+'\n'+readFileSync(from('node_modules/'+name+'/LICENSE'),'utf8'))
].join('\n\n')

const base = process.env.PAW_BASE || '/'
export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), {
    name:'pawstudio-runtime',
    configureServer(server) {
      server.middlewares.use('/'+runtime, (_,res)=>{
        res.setHeader('Content-Type','application/octet-stream')
        res.end(compressed)
      })
    }
  }, {
    name: 'pawstudio-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      this.emitFile({type:'asset',fileName:runtime,source:compressed})
      this.emitFile({type:'asset',fileName:'notices.txt',source:notices})
      const files = ['/', '/models/' + model, '/paw.svg', '/'+runtime,
        ...['dog','cat','kitten','pup'].map(name => '/samples/' + name + '.jpg'),
        ...Object.keys(bundle).filter(path => path!==runtime && !path.endsWith('.wasm') &&
          path!=='notices.txt' && path!=='third-party.md').map(path => '/' + path)]
      const sw = readFileSync(from('offline.js'), 'utf8')
      const version = createHash('sha256').update(base + digest + files.join() + sw).digest('hex').slice(0, 16)
      this.emitFile({ type: 'asset', fileName: 'sw.js',
        source: 'const VERSION = "pawstudio-' + version + '", FILES = ' + JSON.stringify(files.map(path=>base+path.slice(1))) + ';\n' + sw })
    }
  }],
  define: {
    __WASM_URL__: JSON.stringify(base+runtime),
    __MODEL__: JSON.stringify({ path: base+'models/' + model, bytes: manifest.bytes,
      labels: manifest.attributes, ...manifest.input })
  },
  build: { emptyOutDir: false, license: {fileName:'third-party.md'} },
  server: { fs: { strict: true } }
})

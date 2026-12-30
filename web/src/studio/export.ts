import {zipSync} from 'fflate'
import {designs, type Art} from './design'
import {imageIn, loadTypefaces, sheet} from './drawing'
import {renderDesign, withDesign} from './templates'
import {certificate} from './templates/certificate'
import type {Receipt} from './pricing'

export function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve,reject) => {
    canvas.toBlob(blob => {
      canvas.width = 0
      if (blob) resolve(blob)
      else reject(new Error('PNG export failed'))
    }, 'image/png')
  })
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href=url
  link.download=filename
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url), 15000)
}

export const ratios = [
  {width: 1440, height:1440, label:'1x1'},
  {width: 1440, height:1800, label:'4x5'},
  {width: 1080, height:1920, label:'9x16'}
]

function artwork(art: Art) {
  const canvas = document.createElement('canvas')
  renderDesign(canvas,art,1600,false)
  return png(canvas)
}
function proof(art: Art, receipt: Receipt) {
  const canvas = document.createElement('canvas')
  certificate(sheet(canvas,1600), art, receipt)
  return png(canvas)
}

function social(art: Art, width:number, height:number) {
  const canvas = document.createElement('canvas')
  const h=height/width*1000
  imageIn(sheet(canvas,width,h), art, {x:0,y:0,w:1000,h})
  return png(canvas)
}

export type DownloadType = 'photo' | 'book' | 'certificate' | 'social' | 'all'
export async function savePack(art:Art, receipt:Receipt, what:DownloadType) {
  await loadTypefaces()
  const book = async () => (await import('./pdfExporter')).memoryBook(art)
  if (what==='photo') return download(await artwork(art),'PawStudio-'+art.draft.design+'.png')
  if (what==='certificate') return download(await proof(art,receipt),'PawStudio-demo-certificate.png')
  if (what==='book') return download(await book(),'PawStudio-memory.pdf')

  const files: Record<string, Uint8Array> = {}
  const put = async (name:string, blob:Blob) => {files[name]=new Uint8Array(await blob.arrayBuffer())}
  // Encode one large canvas at a time, then store already-compressed files.
  if (what==='all') {
    for(const design of designs) await put(design+'.png', await artwork(withDesign(art,design)))
    await put('demo-certificate.png',await proof(art,receipt))
    await put('memory.pdf',await book())
  }
  for(const size of ratios) await put('social-'+size.label+'.png', await social(art,size.width,size.height))
  const zip = zipSync(files, {level:0})
  download(new Blob([zip as Uint8Array<ArrayBuffer>],{type:'application/zip'}),'PawStudio-'+what+'.zip')
}

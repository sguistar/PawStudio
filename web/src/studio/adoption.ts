import {ranked, type Candidate} from '../ai/inference'
import type {Batch} from '../ai/usePhotos'
import {words, type Language} from '../locale'
import {samples, type Example} from '../samples'
import {newDraft, type Art} from './design'
import {loadTypefaces} from './drawing'
import {type Framing} from './smartCrop'
import {drawAdoption} from './templates/adoption'

export type Profile = {
  id: string
  name: string
  age: string
  location: string
  bio: string
  contact: string
  color: number
  selected?: number
  frames: Record<number, Framing>
  example: boolean
}
export function profile():Profile {
  return {id:crypto.randomUUID(), name:'', age:'', location:'', bio:'', contact:'',
    color:0, frames:{}, example:false}
}

export function suggested(person:Profile, batch:Batch) {
  const order=ranked(batch.photos)
  const photo=order.find(p=>p.id===person.selected) ?? order[0]
  const ready=!!photo && batch.photos.every(p=>p.broken || p.analysis)
  return {photo,order,ready}
}

export function portrait(image:HTMLImageElement, photo:Candidate, pet:Profile, lang:Language):Art {
  const draft=newDraft(photo)
  draft.frame=pet.frames[photo.id] ?? draft.frame
  draft.colors.cover=pet.color
  draft.name=pet.name
  return {image,lang,light:photo.analysis.scene.light,draft}
}

export type Entry={pet:Profile;photo:Candidate}
export async function exportAdoptions(entries:Entry[],lang:Language) {
  const {download,png}=await import('./export')
  await loadTypefaces()
  const files:Record<string,Uint8Array>={}
  for (const [i,{pet,photo}] of entries.entries()) {
    const image=new Image()
    image.src=photo.url
    await image.decode()
    const canvas=document.createElement('canvas')
    drawAdoption(canvas,portrait(image,photo,pet,lang),1600,pet)
    const poster=await png(canvas)
    if(entries.length===1) return download(poster,'PawStudio-adopt.png')
    const file='adoption-'+String(i+1).padStart(2,'0')+'.png'
    files[file]=new Uint8Array(await poster.arrayBuffer())
  }
  const {zipSync}=await import('fflate')
  const zip=zipSync(files,{level:0})
  download(new Blob([zip as Uint8Array<ArrayBuffer>],{type:'application/zip'}),'PawStudio-adoptions.zip')
}

// Reframe a single stock photo per example, never mix animal identities.
async function variations(sample:Example) {
  const image=new Image()
  image.src=sample.url
  await image.decode()
  const result:Blob[]=[]
  for(const [x,y,w,h] of [[0,0,1,1],[.10,.05,.78,.66],[.03,.07,.87,.85]]){
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(image.naturalWidth*w)
    canvas.height=Math.round(image.naturalHeight*h)
    canvas.getContext('2d')!.drawImage(image,image.naturalWidth*x,image.naturalHeight*y,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
    const file=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error()),'image/jpeg',.94))
    result.push(file)
  }
  return result
}

export function sampleProfile(lang:Language,index:number):Profile {
  const t=words(lang)
  return {...profile(),example:true,name:samples[index].name,
    age:index===0?t('2 岁','2 years'):t('1 岁','1 year'),
    location:index===0?'Petaling Jaya':'Kuala Lumpur',
    bio:index===0?t('爱散步，也爱叼花给你。','Long walks and flowers are my favorite things.'):
      t('窗台是我最爱的午睡地点。','Looking for a sunny window and a quiet lap.'),
    color:index===0?0:1}
}
export async function exampleProfiles(lang:Language) {
  return Promise.all([0,1].map(async i=>({pet:sampleProfile(lang,i), files:await variations(samples[i])})))
}

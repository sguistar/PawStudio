import {useEffect, useRef, useState} from 'react'
import {useText} from '../locale'
import type {Example} from '../samples'
import type {Engine} from './onnxSession'
import type {Photo} from './inference'

// One model and one sequential decode queue. Routing uses stable IDs,
// never the currently visible pet, even if a job finishes after a switch.
export function usePhotos() {
  const t=useText()
  const [photos,setPhotos]=useState<Photo[]>([])
  const [messages,setMessages]=useState<Record<string,string>>({})
  const [engine,setEngine]=useState<Engine>()
  const [progress,setProgress]=useState(0)
  const [failed,setFailed]=useState(false)
  const worker=useRef<Worker | null>(null)
  const urls=useRef(new Map<number,string>())
  const sequence=useRef(0)
  const pending=useRef<number | undefined>(undefined)
  const sampleRequest=useRef(0)

  function restart() {
    worker.current?.terminate()
    pending.current=undefined
    setEngine(undefined)
    setProgress(0)
    setFailed(false)
    const w=new Worker(new URL('./inference.worker.ts',import.meta.url),{type:'module'})
    worker.current=w
    w.onerror=()=>{if(w===worker.current)setFailed(true)}
    w.onmessage=({data})=>{
      if(w!==worker.current) return
      if(data.type==='progress') return setProgress(data.progress)
      if(data.type==='failed') return setFailed(true)
      if(data.engine) setEngine(data.engine)
      if(data.type==='ready') return setProgress(100)
      pending.current=undefined
      setPhotos(list=>list.map(p=>p.id!==data.id ? p :
        data.type==='decode' ? {...p,broken:true} : {...p,analysis:data}))
    }
  }

  useEffect(()=>{
    restart()
    function release() {
      worker.current?.terminate()
      worker.current=null
      pending.current=undefined
      sampleRequest.current++
      urls.current.forEach(url=>URL.revokeObjectURL(url))
      urls.current.clear()
      setPhotos([])
      setMessages({})
    }
    const resume=(e:PageTransitionEvent)=>{if(e.persisted)restart()}
    window.addEventListener('pagehide',release)
    window.addEventListener('pageshow',resume)
    return ()=>{
      window.removeEventListener('pagehide',release)
      window.removeEventListener('pageshow',resume)
      release()
    }
  },[])

  useEffect(()=>{
    if (!engine || failed || pending.current!==undefined) return
    const next=photos.find(p=>!p.broken&&!p.analysis)
    if(next){
      pending.current=next.id
      worker.current!.postMessage({id:next.id,file:next.file})
    }
  },[photos,engine,failed])

  function discard(list:Photo[]) {
    for(const {id,url} of list){
      URL.revokeObjectURL(url)
      urls.current.delete(id)
    }
    setPhotos(state=>state.filter(p=>urls.current.has(p.id)))
    if(pending.current!==undefined&&!urls.current.has(pending.current)) restart()
  }

  function batchFor(group:string) {
    const local=photos.filter(p=>p.group===group)
    const message=(value:string)=>setMessages(prev=>({...prev,[group]:value}))
    function add(files:Blob[],names?:string[]) {
      if(group==='owner')sampleRequest.current++
      const images=files.filter(f=>['image/jpeg','image/png','image/webp'].includes(f.type))
      const available=10-local.length
      message([images.length!==files.length?t('已跳过非 JPG、PNG 或 WebP 文件。','Skipped files other than JPG, PNG and WebP.'):'',
        images.length>available?t('最多 10 张，已跳过超出的照片。','Up to 10 photos. Extra files were skipped.'):''].join(' '))
      const first=(local.at(-1)?.number??0)+1
      const added=images.slice(0,available).map((file,i)=>{
        const id=++sequence.current
        const url=URL.createObjectURL(file)
        urls.current.set(id,url)
        return {id,group,number:first+i,url,file,sampleName:names?.[i]}
      })
      setPhotos(list=>list.concat(added))
    }
    async function sample(examples:Example[]) {
      const token=++sampleRequest.current
      try {
        const files=await Promise.all(examples.map(async ({url})=>{
          const r=await fetch(url)
          if(!r.ok) throw Error()
          return r.blob()
        }))
        if(token===sampleRequest.current) add(files,examples.map(e=>e.name))
      } catch {
        if(token===sampleRequest.current)message(t('示例加载失败，请联网重试或用自己的照片。','Try your own photos or reconnect to load the samples.'))
      }
    }
    function remove(id:number) {
      discard(local.filter(p=>p.id===id))
      message('')
    }
    function clear() {
      if(group==='owner')sampleRequest.current++
      discard(local)
      message('')
    }
    function confirm(id:number) {
      setPhotos(list=>list.map(p=>p.id===id?{...p,confirmed:true}:p))
    }
    return {photos:local,message:messages[group]??'',add,remove,clear,confirm,sample}
  }
  return {batchFor,engine,progress,failed,restart}
}
export type Groups = ReturnType<typeof usePhotos>['batchFor']
export type Batch = ReturnType<Groups>

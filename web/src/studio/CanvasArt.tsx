import {useEffect, useRef, useState, type PointerEvent} from 'react'
import type {Art} from './design'
import {loadTypefaces} from './drawing'
import {clamp, crop, type Framing, type Region} from './smartCrop'
import {frames, renderDesign} from './templates'
import {cn} from '../cn'

export function useArtworkSource(url: string) {
  const [image,setImage] = useState<HTMLImageElement>()
  const [failure,setFailure] = useState('')
  useEffect(()=>{
    let active=true
    const source=new Image()
    source.src=url
    Promise.all([source.decode(),loadTypefaces()]).then(()=>{
      if (active) setImage(source)
    }).catch(()=>{if (active) setFailure(url)})
    return ()=>{active=false}
  },[url])
  return {image:image?.getAttribute('src')===url ? image : undefined, failed:failure===url}
}

type Draw = (canvas:HTMLCanvasElement, art:Art, width:number, preview:boolean) => void
type Props = {
  art:Art
  label:string
  preview?:boolean
  width?:number
  onFrame?:(frame:Framing)=>void
  window?:Region
  draw?:Draw
  className?:string
}

export function CanvasArt({art,label,preview=false,width=600,onFrame,window:frame,draw=renderDesign,className}:Props) {
  const ref=useRef<HTMLCanvasElement>(null)
  const start=useRef<{left:number;top:number;frame:Framing} | null>(null)
  useEffect(()=>{
    const id=requestAnimationFrame(()=>draw(ref.current!,art,width,preview))
    return ()=>cancelAnimationFrame(id)
  },[art,draw,width,preview])

  function begin(e:PointerEvent<HTMLCanvasElement>) {
    if (!onFrame) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current={left:e.clientX,top:e.clientY,frame:art.draft.frame}
  }
  function move(e:PointerEvent<HTMLCanvasElement>) {
    const first=start.current
    if(!onFrame||!first) return
    const area=frame??frames[art.draft.design]
    const scale=1000/e.currentTarget.getBoundingClientRect().width
    const w=art.image.naturalWidth, h=art.image.naturalHeight
    const src=crop(w,h,area.w/area.h,first.frame)
    // Start at the actual clamped crop center to avoid dead travel at edges.
    const x=clamp(src.x-(e.clientX-first.left)*scale*src.w/area.w,0,w-src.w)
    const y=clamp(src.y-(e.clientY-first.top)*scale*src.h/area.h,0,h-src.h)
    onFrame({...first.frame,x:(x+src.w/2)/w,y:(y+src.h/2)/h})
  }
  return <canvas ref={ref} role="img" aria-label={label} width={width} height={width*1.25}
    onPointerDown={begin} onPointerMove={move} onLostPointerCapture={()=>{start.current=null}}
    className={cn('block aspect-4/5 w-full',onFrame&&'cursor-grab touch-none active:cursor-grabbing',className)}/>
}

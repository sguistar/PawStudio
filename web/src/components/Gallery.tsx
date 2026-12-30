import {useContext, useState} from 'react'
import {ChevronLeft, ChevronRight} from 'lucide-react'
import {LanguageContext, useText} from '../locale'
import {samples} from '../samples'
import {CanvasArt, useArtworkSource} from '../studio/CanvasArt'
import {defaultColors, designs, titles, type Art} from '../studio/design'
import {cn} from '../cn'

const picks=[0,1,3]
export function Gallery() {
  const [index,setIndex]=useState(0)
  const lang=useContext(LanguageContext)
  const t=useText()
  const design=designs[index]
  const sample=samples[picks[index]]
  const {image,failed}=useArtworkSource(sample.url)
  const art:Art|undefined=image ? {
    image, lang, light:.5, draft: {
      design, colors:defaultColors, name:sample.name, trait:[1,3,5][index],
      note:'', date:new Date().toISOString().slice(0,10),
      frame:{x:[.5,.51,.6][index], y:[.355,.41,.48][index],zoom:1,enhance:true}
    }
  }:undefined
  const move=(delta:number)=>setIndex(i=>(i+delta+designs.length)%designs.length)
  return <section className="relative mx-auto w-full max-w-lg self-center" aria-label={t('成品示例','Sample designs')}>
    <div className="relative isolate flex aspect-square items-center justify-center overflow-hidden rounded-[2rem] bg-emerald-100/60">
      <svg viewBox="0 0 500 500" className="absolute inset-0 size-full text-emerald-800/15" aria-hidden="true">
        <circle cx="230" cy="245" r="228" fill="none" stroke="currentColor" strokeDasharray="3 8" strokeWidth="1.5"/>
        <path d="M460 320C348 454 276 402 310 390C357 374 374 501 488 413M-36 120C66 -15 133 183 70 121C30 85 142 -37 236 0" stroke="currentColor" strokeWidth="3" fill="none"/>
      </svg>
      <div className="absolute aspect-4/5 w-[63%] translate-x-5 rotate-6 bg-emerald-950 shadow-lg"/>
      <div className="absolute aspect-4/5 w-[63%] translate-x-3 rotate-2 bg-amber-50 shadow-md"/>
      <div className="relative aspect-4/5 w-[64%] -rotate-6 bg-white shadow-xl">
        {art?<CanvasArt art={art} width={720} label={titles(t)[design]}/>:failed?<img alt={sample[lang]} src={sample.url} className="size-full object-cover"/>:null}
      </div>
      <svg viewBox="0 0 88 94" className="absolute top-8 right-4 w-[16%] text-amber-400" aria-hidden="true">
        <path d="M40 1 Q42 33 78 37 Q45 39 40 73 Q36 41 2 37 Q36 34 40 1 M72 60 Q73 74 88 76 Q74 78 72 93 Q70 78 56 76 Q70 74 72 60" fill="currentColor"/>
      </svg>
      <span className="absolute bottom-3 left-3 -rotate-6 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 shadow-sm">{t('成品示例','Sample print')}</span>
    </div>
    <div className="mt-4 flex items-center justify-center gap-5">
      <button aria-label={t('上一个模板','Previous design')} className="round" onClick={()=>move(-1)}><ChevronLeft size={18}/></button>
      <div aria-live="polite" className="w-36 text-center">
        <b className="text-sm">{titles(t)[design]}</b>
        <div className="mt-2 flex justify-center gap-1.5">{designs.map((d,i)=><span key={d} className={cn('h-1.5 rounded-full',i===index?'w-5 bg-emerald-800':'w-1.5 bg-stone-300')}/>)}</div>
      </div>
      <button aria-label={t('下一个模板','Next design')} className="round" onClick={()=>move(1)}><ChevronRight size={18}/></button>
    </div>
  </section>
}

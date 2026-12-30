import {useContext, useState, type ReactNode} from 'react'
import {ArrowUpRight, Plus, ShieldCheck, Upload} from 'lucide-react'
import {cn} from '../cn'
import {LanguageContext, useText} from '../locale'
import {samples, type Example} from '../samples'
import {Gallery} from './Gallery'

export function Picker({add, compact=false}:{add:(files:File[])=>void; compact?:boolean}) {
  const t=useText()
  return <label className={cn('button focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-emerald-600',compact && 'secondary')}>
    <input className="sr-only" type="file" multiple accept="image/jpeg,image/png,image/webp"
      onChange={e=>{add(Array.from(e.target.files || [])); e.target.value=''}}/>
    {compact ? <><Plus size={17}/>{t('添加照片','Add photos')}</> : <><Upload size={18}/>{t('选择照片','Choose photos')}</>}
  </label>
}

export function DropZone({children, add, className}:{children:ReactNode; add:(files:File[])=>void; className?:string}) {
  const [active, setActive] = useState(false)
  return <div onDragOver={e=>{e.preventDefault();setActive(true)}}
    onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setActive(false)}}
    onDrop={e=>{e.preventDefault();setActive(false);add(Array.from(e.dataTransfer.files))}}
    className={cn(className, active && 'outline-3 outline-emerald-600 bg-emerald-50')}>{children}</div>
}

export interface UploadProps {
  add:(files:File[])=>void
  sample:(items:Example[])=>void
  error:string
}

export function UploadBox({add,sample,error}:UploadProps) {
  const lang=useContext(LanguageContext)
  const t=useText()
  return <>
    <DropZone add={add} className="mt-6 rounded-3xl border-2 border-dashed border-emerald-900/30 bg-white px-3 py-6 text-center">
      <p className="mb-1 text-base font-semibold">{t('拖放照片到这里','Drop your photos here')}</p>
      <p className="mb-4 text-sm text-stone-600">{t('1–10 张 · JPG、PNG 或 WebP','1–10 images · JPG, PNG or WebP')}</p>
      <Picker add={add}/>
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
    </DropZone>
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
      <div className="flex -space-x-2">{samples.map(item=><button key={item.url} onClick={()=>sample([item])}
        className="relative size-11 rounded-full border-2 border-stone-50 focus-visible:z-10" aria-label={t('试用示例：','Try sample · ')+item[lang]}>
        <img className="size-full rounded-full object-cover" alt="" src={item.url}/>
      </button>)}</div>
      <button className="flex min-h-11 items-center gap-1 text-sm font-bold text-emerald-800 underline-offset-4 hover:underline" onClick={()=>sample(samples)}>
        {t('用这 4 张示例试一试','Try all 4 samples')}<ArrowUpRight size={17}/>
      </button>
    </div>
    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-stone-600 sm:text-sm"><ShieldCheck size={16}/>{t('照片只在这台设备处理，不会上传','Photos stay on this device')}</p>
  </>
}

export function Uploader(props:UploadProps) {
  const t=useText()
  return <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
    <div>
      <h1 className="text-balance text-4xl leading-[1.08] font-bold sm:text-6xl">
        {t('给毛孩子，','Give your pet')}<br/>
        <span className="relative inline-block">{t('一张专属封面','the cover.')}
          <svg className="absolute -bottom-3 left-0 h-3 w-full text-amber-400" viewBox="0 0 320 14" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1 10 Q131 -4 319 7 Q155 6 2 14Z" fill="currentColor"/>
          </svg>
        </span>
      </h1>
      <p className="mt-7 max-w-lg text-pretty leading-7 text-stone-600 sm:text-lg">
        {t('免费挑选上镜好照，制作杂志、收藏卡和贺卡。模拟解锁高清套装，看看其中的 70% 如何支持动物救助。',
           'Pick a favorite for free. Make a cover, hero card and holiday greeting. See how 70% of a simulated purchase would support rescues.')}
      </p>
      <UploadBox {...props}/>
    </div>
    <Gallery/>
  </section>
}

import {useContext, useEffect, useRef} from 'react'
import {ArrowLeft, Check, Move} from 'lucide-react'
import {LanguageContext, useText} from '../locale'
import type {Candidate} from '../ai/inference'
import {CanvasArt, useArtworkSource} from '../studio/CanvasArt'
import {FrameControls} from '../studio/FrameControls'
import {designs, palettes, titles, traits, type Art, type Draft} from '../studio/design'
import {withDesign} from '../studio/templates'
import {cn} from '../cn'
import type {Receipt} from '../studio/pricing'
import {Checkout} from './MockCheckoutModal'
import {Downloads} from './Downloads'

export function ColorChoices({value, change}:{value:number;change:(color:number)=>void}) {
  const lang=useContext(LanguageContext)
  const t=useText()
  return <fieldset className="flex items-center gap-4">
    <legend className="float-left mr-auto text-sm font-bold">{t('配色','Color')}</legend>
    <div className="flex gap-2">
      {palettes.map((color,i)=><label className={cn('grid size-10 cursor-pointer place-items-center rounded-full border-2 border-transparent focus-within:outline-2',value===i&&'border-emerald-950')} key={color.ink}>
        <input type="radio" className="sr-only" checked={i===value} name="color" aria-label={color.name[lang==='zh'?0:1]} onChange={()=>change(i)}/>
        <span className="grid size-7 place-items-center rounded-full text-white" style={{backgroundColor:color.ink}}>{i===value&&<Check size={15}/>}</span>
      </label>)}
    </div>
  </fieldset>
}

type Props = {
  eligible:number; complete:(receipt:Receipt)=>void
  photo:Candidate; draft:Draft; update:(patch:Partial<Draft>)=>void; back:()=>void
}
export function ProductPreview({photo,draft,update,back,eligible,complete}:Props) {
  const t=useText()
  const lang=useContext(LanguageContext)
  const {image,failed}=useArtworkSource(photo.url)
  const title=useRef<HTMLHeadingElement>(null)
  const downloads=useRef<HTMLDivElement>(null)
  useEffect(()=>{title.current?.focus({preventScroll:true});window.scrollTo(0,0)},[])
  useEffect(()=>{
    if(draft.receipt) downloads.current?.scrollIntoView({block:'nearest'})
  },[draft.receipt])
  const art:Art | undefined = image ? {image, draft, lang, light:photo.analysis.scene.light} : undefined
  const design=draft.design
  const names=titles(t)
  return <section>
    <div className="mb-5 flex items-center justify-between gap-2">
      <button className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold hover:underline" onClick={back}><ArrowLeft size={17}/>{t('返回选片','Back to photos')}</button>
      <h1 className="text-xl font-bold outline-none sm:text-2xl" ref={title} tabIndex={-1}>{t('纪念品工坊','Keepsake studio')}</h1>
    </div>
    {!art ? <div className="grid min-h-80 place-items-center" role="status">
      {failed?t('无法打开照片，请返回重选。','Unable to open the photo. Go back to try another.') : t('正在准备画布…','Preparing artwork…')}
    </div> :
    <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <div className="rounded-3xl bg-stone-200/65 px-4 py-5 sm:p-7 lg:sticky lg:top-4">
        <div className="mx-auto w-full max-w-[min(100%,49dvh)] shadow-lg">
          <CanvasArt art={art} width={draft.receipt?900:600} label={names[design]} preview={!draft.receipt}
            onFrame={frame=>update({frame})}/>
        </div>
        <p className="mt-5 flex justify-center gap-1.5 text-center text-xs font-medium text-stone-600"><Move size={15}/>
          {t('拖动画面调整位置','Drag to reframe')} · {draft.receipt?'1600 × 2000 PNG':t('带水印预览','Watermarked preview')}</p>
      </div>
      <div className="min-w-0 space-y-4">
        <fieldset>
          <legend className="sr-only">{t('模板','Template')}</legend>
          <div className="grid grid-cols-3 gap-2">
            {designs.map(d=><label key={d} className="option flex-col gap-2 p-2 text-center">
              <input className="sr-only" type="radio" name="template" checked={design===d} onChange={()=>update({design:d})}/>
              <CanvasArt art={withDesign(art,d)} width={112} label="" className="w-14 rounded-sm shadow-sm"/>
              {names[d]}
            </label>)}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">{t('宠物名字','Pet name')}
            <input value={draft.name} placeholder={t('小可爱','Darling')} maxLength={24} autoComplete="off" onChange={e=>update({name:e.target.value})}/>
          </label>
          <label className="field">{t('性格标签','Personality')}
            <select value={draft.trait} onChange={e=>update({trait:Number(e.target.value)})}>
              {traits.map((pair,i)=><option key={i} value={i}>{pair[lang==='zh'?0:1]}</option>)}
            </select>
          </label>
        </div>
        {design==='quest' && <p className="text-xs text-stone-600">{t('卡牌数值随性格标签变化，仅供娱乐。','Game stats come from your chosen trait, just for fun.')}</p>}
        <ColorChoices value={draft.colors[design]} change={color=>update({colors:{...draft.colors,[design]:color}})}/>
        <FrameControls scene={photo.analysis.scene} frame={draft.frame} update={frame=>update({frame})}/>
        <details className="rounded-xl border border-stone-200 bg-white px-4">
          <summary className="cursor-pointer py-3 text-sm font-semibold">{t('纪念日期与成长寄语（选填）','Date & memory note (optional)')}</summary>
          <div className="space-y-3 pb-4">
            <label className="field">{t('纪念日期','Memory date')}
              <input type="date" min="1900-01-01" max="9999-12-31" value={draft.date} onChange={e=>{if(e.target.value)update({date:e.target.value})}}/>
            </label>
            <label className="field">{t('写在成长 PDF 的第二页','For page two of the PDF')}
              <input maxLength={72} value={draft.note} autoComplete="off" onChange={e=>update({note:e.target.value})}
                placeholder={t('今天的你，又让我多笑了一次。','You gave me one more reason to smile today.')}/>
            </label>
          </div>
        </details>
        <p className="text-sm leading-6 text-stone-600">{t('一张照片，三款高清 PNG、两页成长 PDF、三种社媒裁剪和可分享的模拟公益证书。','One photo, three HD designs, a two-page PDF, three social crops and a shareable demo certificate.')}</p>
        <div ref={downloads}>
          {draft.receipt?<Downloads art={art} receipt={draft.receipt}/>:<Checkout eligible={eligible} complete={complete}/>}
        </div>
      </div>
    </div>}
  </section>
}

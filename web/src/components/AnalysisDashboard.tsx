import {useRef, useLayoutEffect, useState} from 'react'
import {Check, ChevronDown, CircleHelp, ImageOff, Maximize2, ScanEye, Trash2, ArrowRight} from 'lucide-react'
import {Compare} from './Compare'
import {Dialog} from '@base-ui/react/dialog'
import {diagnose, ranked, scoreGap, uncertain, type Photo, type Candidate, type Analysis} from '../ai/inference'
import {photoName, useText} from '../locale'
import {cn} from '../cn'

export function PixelMap({image,overlay=false}:{image:ImageData;overlay?:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>{
    ref.current!.getContext('2d')!.putImageData(image,0,0)
  },[image])
  return <canvas aria-hidden="true" ref={ref} width={image.width} height={image.height}
    className={overlay?'absolute inset-0 size-full':'aspect-square w-full rounded-lg bg-stone-100'}/>
}

function Advice({result}:{result:Analysis}) {
  const t=useText()
  const items = diagnose(result.attrs,t)
  const tips = items.filter(x=>x.review)
  const {light, edgeDetail} = result.scene
  return <>
    <div className="flex items-end justify-between gap-2">
      <div><h2 className="text-sm font-medium text-stone-600">{t('预计关注度','Attention estimate')}</h2>
        <div className="mt-1 flex items-baseline gap-2"><strong className="text-5xl tabular-nums">{result.score.toFixed(1)}</strong><span className="text-stone-500">/ 100</span></div></div>
      <div className="text-right text-xs leading-5 text-stone-600 tabular-nums">{result.engine}<br/>{t('推理','Inference')} {result.ms.toFixed(1)} ms<br/>{t('含解码','With decode')} {result.totalMs.toFixed(1)} ms</div>
    </div>
    <p className="mt-3 text-sm leading-6 text-stone-600">{t('分数参考历史浏览热度，适合辅助比较，不能预测领养结果。','Based on past profile views. Use this for comparison only. It cannot predict adoption.')}</p>
    <div className="my-4 border-t border-stone-200"/>
    <h3 className="flex items-center gap-2 text-lg font-bold"><ScanEye size={21}/>{t('拍摄建议','Photo notes')}</h3>
    <ul className="mt-3 space-y-2 text-sm leading-6">
      <li><b>{t('光线','Light')} · </b>{light<.29?t('整体偏暗，可尝试窗边柔光。','Try soft window light for this dark frame.'):
        light>.74?t('画面明亮，检查浅色毛发是否保留细节。','Check lighter fur for lost highlights.'):
        t('整体亮度适中，留意眼周阴影。','Moderate brightness. Check shadows around the eyes.')}</li>
      {edgeDetail>.18&&<li><b>{t('构图','Composition')} · </b>{t('边缘细节较多，尝试简洁背景。','The edges are busy. Try a simpler background.')}</li>}
      {tips.slice(0,3).map(item=><li key={item.key}><b>{item.name} · </b>{item.tip}</li>)}
    </ul>
    <div className="my-4 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
      <b>{t('请人工检查对焦与动作','Check focus and pose yourself')}</b>
      <p>{t('这两项模型判断不稳定。放大查看眼睛和毛发是否清晰，再挑选姿态自然的瞬间。','These signals are unreliable. Zoom in on the eyes and fur, then look for a natural pose.')}</p>
    </div>
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold">{t('查看全部 12 项检查','All 12 photo checks')}<ChevronDown size={18} className="group-open:rotate-180"/></summary>
      <p className="mb-2 text-xs leading-5 text-stone-600">{t('仅提示可能需要留意的地方，未提示也可能有遗漏。','Suggestions can miss details. Review the original before sharing.')}</p>
      <dl className="divide-y divide-stone-100">{items.map(item=><div className="py-2 text-sm" key={item.key}>
        <dt className="flex justify-between font-medium">{item.name}<span className={cn('text-stone-500',(item.review||item.manual)&&'text-amber-800')}>{item.manual?t('手动检查','Manual'):item.review?t('建议留意','Review'):t('未提示','No flag')}</span></dt>
        {(item.review||item.manual)&&<dd className="mt-1 leading-5 text-stone-600">{item.tip}</dd>}
      </div>)}</dl>
    </details>
  </>
}

type Props = {
  photos:Photo[]
  remove:(id:number)=>void
  confirm:(id:number)=>void
  chosenId?:number
  choose:(id?:number)=>void
  action:(photo:Candidate)=>void
  actionName:(photo:Candidate)=>string
}
export function Dashboard({photos,remove,confirm,chosenId,choose,action,actionName}:Props) {
  const t=useText()
  const label=(p:Photo)=>photoName(p.number,t)
  const [selection,select] = useState(chosenId)
  const [map,showMap] = useState(false)
  const sorted = ranked(photos)
  const list = [...sorted,...photos.filter(p=>!p.analysis||uncertain(p))]
  const pending = photos.filter(uncertain)
  const current = photos.find(p=>p.id===selection) ?? list[0]
  const chosen = sorted.find(p=>p.id===chosenId)
  const active = sorted.find(p=>p.id===current.id)
  const finished = photos.every(p=>p.analysis || p.broken)
  const canCompare = finished && sorted.length > 1
  const close = canCompare && scoreGap(sorted[0],sorted[1]) < 5
  const other = chosen && chosen!==active ? chosen : sorted.find(p=>p!==active)
  function pick(id:number) {choose(id);select(id)}
  const status=(p:Photo)=>p.broken?t('无法读取','Invalid'):!p.analysis?t('等待分析','Queued'):uncertain(p)?t('待确认','Review'):p.analysis.score.toFixed(1)+t(' 分',' pts')
  return <>
    {pending.length>0 && finished && <button className="button secondary mt-4" onClick={()=>select(pending[0].id)}>
      {t('逐张确认猫狗照片','Review possible pet photos')} ({pending.length})
    </button>}
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
    <div className="min-w-0">
      <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-3xl bg-stone-900 sm:h-[min(46dvh,460px)]">
        {current.broken ? <ImageOff className="text-white" size={40}/> :
        <div className="relative grid max-h-full max-w-full place-items-center">
          <img src={current.url} alt={label(current)} className="block max-h-72 max-w-full sm:max-h-[min(46dvh,460px)]"/>
          {map && active && <PixelMap image={active.analysis.scene.heat} overlay/>}
        </div>}
        <span className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-black/65 px-3 py-2 text-xs font-semibold text-white">
          {chosen===current && <><Check size={16}/>{t('已选定','Picked')} · </>}{label(current)}
        </span>
        <div className="absolute right-3 bottom-3 flex gap-2">
          {active && <button className={cn('button secondary px-3 text-xs',map&&'bg-amber-200 hover:bg-amber-100')} aria-pressed={map} onClick={()=>showMap(!map)}><ScanEye size={16}/>{t('画面细节','Detail map')}</button>}
          {!current.broken&&<Dialog.Root>
            <Dialog.Trigger className="round" aria-label={t('放大查看原图','Zoom into original')}><Maximize2 size={17}/></Dialog.Trigger>
            <Dialog.Portal><Dialog.Backdrop className="fixed inset-0 z-40 bg-black/90"/>
              <Dialog.Popup className="fixed inset-4 z-50 overflow-auto">
                <Dialog.Title className="sr-only">{t('原图细节','Original photo')}</Dialog.Title>
                <img src={current.url} alt={label(current)} className="mx-auto max-w-none"/>
                <Dialog.Close className="button fixed top-6 right-6">{t('关闭原图','Close original')}</Dialog.Close>
              </Dialog.Popup>
            </Dialog.Portal></Dialog.Root>}
          <button className="round" aria-label={t('移除','Remove ')+label(current)} onClick={()=>remove(current.id)}><Trash2 size={17}/></button>
        </div>
      </div>
      {active&&map&&<p className="mt-2 text-xs text-stone-600">{t('暖色表示局部明暗变化较多，辅助设置裁剪中心。它不能识别脸部，也不解释关注度分数。','Warm areas show local contrast used for cropping. They do not indicate a face or explain the attention score.')}</p>}
      <div className="my-3 flex flex-wrap items-center justify-between gap-2">
        {chosen ? <button className="flex min-h-11 items-center gap-1 text-sm font-semibold hover:underline"
          onClick={()=>select(chosen.id)}><Check size={17}/>{t('已选定','Picked ')}{label(chosen)}</button>
          : <p className="text-sm text-stone-600">{!finished ? t('分析完成后再比较','Preparing your photos…') :
            close ? t('前两张分数接近，建议并排比较','Close scores. Compare the top two.') : t('点选照片查看详情','Select a photo to see details')}</p>}
        {active && canCompare && other &&
          <Compare first={active} second={other} chosen={chosen?.id} onPick={pick}/>}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {list.map((p,i)=><button key={p.id} className={cn('relative rounded-xl border-2 border-transparent bg-white p-1',p===current&&'border-emerald-800')}
            aria-pressed={p===current} aria-label={label(p)+' '+status(p)} onClick={()=>select(p.id)}>
          {p.analysis ? <PixelMap image={p.analysis.thumbnail}/> :
            <div className="grid aspect-square place-items-center rounded-lg bg-stone-100">{p.broken ? <ImageOff/> : label(p)}</div>}
          {chosen===p ? <span className="absolute top-2 left-2 rounded-full bg-emerald-900 px-2 py-1 text-xs font-semibold text-white">{t('已选','Picked')}</span>
            : i===0&&canCompare&&!close&&!chosen&&<span className="absolute top-2 left-2 rounded-full bg-amber-300 px-2 py-1 text-xs font-semibold">{t('参考','Top')}</span>}
          <div className="py-1 text-xs font-semibold tabular-nums sm:text-sm">{status(p)}</div>
        </button>)}
      </div>
    </div>
    <aside className="min-w-0 rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
      {current.broken ? <p role="alert">{t('无法读取这张照片。请移除后换一张 JPG、PNG 或 WebP 图片。','Unable to read this file. Try a different JPG, PNG or WebP image.')}</p>
      : !current.analysis ? <p role="status">{t('正在分析这张照片…','Analyzing this photo…')}</p>
      : !active ? <><CircleHelp size={32}/><h2 className="my-4 text-xl font-bold">{t('这张照片里有猫或狗吗？','Is there a cat or dog in this photo?')}</h2>
        <p className="leading-7">{t('暂时没能认出猫狗，已将它排除在推荐之外。宠物太远或被遮挡时也可能出现这种情况。','This photo is outside the ranking for now. Distant or partly hidden pets can be hard to recognize.')}</p>
        <div className="mt-5 flex flex-wrap gap-3"><button className="button" onClick={()=>{
          confirm(current.id)
          select(pending.find(p=>p.id!==current.id)?.id ?? current.id)
        }}><Check size={16}/>{t('有，加入排序','Yes, include it')}</button>
        <button className="button secondary" onClick={()=>remove(current.id)}>{t('移除照片','Remove')}</button></div></>
      : <>
        <button className="button w-full" onClick={()=>{pick(active.id);action(active)}}>{actionName(active)} <ArrowRight size={17}/></button>
        <button type="button" aria-pressed={chosen===active}
          className="mb-3 flex min-h-11 w-full items-center justify-center gap-2 text-sm font-semibold text-emerald-800 hover:underline"
          onClick={()=>chosen===active ? choose(undefined) : pick(active.id)}>
          {chosen===active ? <><Check size={17}/>{t('已选定这张 · 取消','Selected · Undo')}</> : t('选定这张','Mark as my pick')}
        </button>
        <Advice result={current.analysis}/>
      </>}
    </aside>
  </div></>
}

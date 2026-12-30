import {RotateCcw, Sparkles} from 'lucide-react'
import {useText} from '../locale'
import {autoFrame, type Scene, type Framing} from './smartCrop'

type Props = {scene:Scene; frame:Framing; update:(next:Framing)=>void}
export function FrameControls({scene,frame,update}: Props) {
  const t=useText()
  return <div>
    <div className="flex items-center justify-between gap-2">
      <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold">
        <input className="size-4 accent-emerald-900" type="checkbox" checked={frame.enhance}
          onChange={e=>update({...frame,enhance:e.target.checked})}/>
        <Sparkles size={16}/>{t('优化光色','Enhance light & color')}
      </label>
      <button className="flex min-h-10 items-center gap-1 text-xs font-medium hover:underline"
        onClick={()=>update({...autoFrame(scene),enhance:frame.enhance})}><RotateCcw size={14}/>{t('重置裁剪','Reset crop')}</button>
    </div>
    <label className="flex items-center gap-4 text-sm">
      {t('缩放','Zoom')}
      <input className="min-w-0 grow accent-emerald-900" type="range" min="1" max="2.5" step="0.01"
        value={frame.zoom} onChange={e=>update({...frame,zoom:e.target.valueAsNumber})}/>
      <span className="w-12 text-right tabular-nums">{frame.zoom.toFixed(2)}×</span>
    </label>
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer py-1 text-stone-600">{t('微调裁剪中心','Fine-tune crop center')}</summary>
      {(['x','y'] as const).map(axis=><label key={axis} className="flex items-center gap-4 py-1">
        {axis==='x'?t('横向','Horizontal'):t('纵向','Vertical')}
        <input className="min-w-0 grow accent-emerald-900" type="range" min="0" max="1" step="0.01"
          value={frame[axis]} onChange={e=>update({...frame,[axis]:e.target.valueAsNumber})}/>
      </label>)}
      <p className="text-xs leading-5 text-stone-600">{t('画面已铺满时，先放大再移动。','Zoom in first if a side already fits the frame.')}</p>
    </details>
  </div>
}

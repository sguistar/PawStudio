import {useState} from 'react'
import {RotateCcw} from 'lucide-react'
import {AlertDialog} from '@base-ui/react/alert-dialog'
import {useText} from '../locale'
import {ranked, uncertain, type Candidate, type Photo} from '../ai/inference'
import type {Batch} from '../ai/usePhotos'
import {newDraft, type Draft} from '../studio/design'
import {Dashboard} from './AnalysisDashboard'
import {ProductPreview} from './ProductPreview'
import {DropZone, Picker, Uploader} from './Uploader'

export function Reset({clear,pet}:{clear:()=>void;pet?:string}) {
  const t=useText()
  return <AlertDialog.Root>
    <AlertDialog.Trigger className="flex min-h-11 items-center gap-1.5 text-sm font-medium hover:underline">
      <RotateCcw size={16}/>{pet?t('移除档案','Remove profile'):t('清空重选','Start over')}
    </AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-black/45"/>
      <AlertDialog.Popup className="dialog-frame">
        <AlertDialog.Title className="text-xl font-bold">{pet?t('移除档案 ','Remove profile ')+pet+'?':t('清空这批照片？','Clear this batch?')}</AlertDialog.Title>
        <AlertDialog.Description className="my-4 text-sm leading-6">
          {pet?t('只会清除此档案的照片与编辑。设备原图和其他档案不受影响。','Only photos and edits in this profile will be cleared. Other profiles and originals stay intact.'):t('这批照片、编辑和模拟解锁会从页面移除。设备上的原图与已下载文件不受影响。','This clears the photos, edits and demo unlocks from this session. Your originals and downloads stay on your device.')}
        </AlertDialog.Description>
        <div className="flex flex-wrap justify-end gap-2">
          <AlertDialog.Close className="button secondary">{t('取消','Cancel')}</AlertDialog.Close>
          <AlertDialog.Close className="button" onClick={clear}>{pet?t('确认移除','Remove'):t('确认清空','Clear batch')}</AlertDialog.Close>
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
}

export function BatchStatus({photos}:{photos:Photo[]}) {
  const t=useText()
  const left=photos.filter(p=>!p.broken&&!p.analysis).length
  const flagged=photos.filter(uncertain).length
  return <p role="status" className="mt-1.5 text-sm text-stone-600 tabular-nums">{photos.length} / 10 {t('张','photos')}
    {left>0?t(' · 已处理 ',' · Processed ')+(photos.length-left)+t(' 张',''):t(' · 处理完成',' · Ready')}
    {flagged>0 && ' · '+flagged+t(' 张待确认',' to review')}
    {photos.some(p=>p.broken)&&t(' · 有图片无法读取',' · Unreadable file')}
  </p>
}

export function Owner({batch}:{batch:Batch}) {
  const t=useText()
  const [choice,choose]=useState<number>()
  const [editing,setEditing]=useState<number>()
  const [drafts,setDrafts]=useState<Record<number,Draft>>({})
  const {photos,add,sample,message,confirm}=batch

  function update(id:number, patch:Partial<Draft>) {
    setDrafts(state=>({...state,[id]:{...state[id],...patch}}))
  }
  function open(photo:Candidate) {
    if(!drafts[photo.id]) update(photo.id,newDraft(photo))
    setEditing(photo.id)
  }
  function remove(id:number){
    if(id===choice) choose(undefined)
    setDrafts(state=>{
      const next={...state}
      delete next[id]
      return next
    })
    batch.remove(id)
  }
  function clear(){
    setDrafts({})
    choose(undefined)
    batch.clear()
  }

  const available=ranked(photos)
  const photo=available.find(p=>p.id===editing)
  const locked=available.filter(p=>!drafts[p.id]?.receipt)
  if(photo) return <ProductPreview key={photo.id} photo={photo} draft={drafts[photo.id]} eligible={locked.length}
    complete={receipt=>{
      const covered=receipt.offer==='batch'?locked:[photo]
      setDrafts(previous=>{
        const next={...previous}
        for(const p of covered) next[p.id]={...(previous[p.id]??newDraft(p)),receipt}
        return next
      })
    }}
    update={patch=>update(photo.id,patch)} back={()=>{setEditing(undefined);window.scrollTo(0,0)}}/>
  if(!photos.length) return <Uploader add={add} sample={sample} error={message}/>
  return <DropZone add={add}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-3xl font-bold">{t('选片工作台','Pick a favorite')}</h1>
        <BatchStatus photos={photos}/></div>
      <div className="flex items-center gap-4">
        {photos.length<10 && <Picker add={add} compact/>}
        <Reset clear={clear}/>
      </div>
    </div>
    {message && <p role="alert" className="mt-3 text-sm text-red-800">{message}</p>}
    {photos.some(p=>drafts[p.id]?.receipt) && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <strong>{t('已解锁','Unlocked')}</strong>
      {photos.filter(p=>drafts[p.id]?.receipt).map(p=><button key={p.id} className="button secondary min-h-10 px-3"
        onClick={()=>{choose(p.id);setEditing(p.id)}}>{t('照片 ','Photo ')}{p.number}</button>)}
    </div>}
    <Dashboard photos={photos} chosenId={choice} choose={choose} remove={remove} confirm={confirm} action={open}
      actionName={p=>drafts[p.id]?.receipt?t('返回已解锁的工坊','Open unlocked set'):t('用这张制作纪念品','Make a keepsake')}/>
  </DropZone>
}

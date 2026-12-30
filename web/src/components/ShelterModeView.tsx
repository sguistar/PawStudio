import {useContext, useState} from 'react'
import {ArrowLeft, ArrowRight, Download, FileArchive, HeartHandshake, Plus, ScanEye} from 'lucide-react'
import {diagnose, points, uncertain, type Candidate} from '../ai/inference'
import type {Batch, Groups} from '../ai/usePhotos'
import {LanguageContext, photoName, useText} from '../locale'
import {samples} from '../samples'
import {cn} from '../cn'
import {CanvasArt, useArtworkSource} from '../studio/CanvasArt'
import {FrameControls} from '../studio/FrameControls'
import {defaultColors, type Art} from '../studio/design'
import {exampleProfiles, exportAdoptions, portrait, profile, sampleProfile, suggested, type Entry, type Profile} from '../studio/adoption'
import {adoptionWindow, drawAdoption} from '../studio/templates/adoption'
import {ColorChoices} from './ProductPreview'
import {Dashboard, PixelMap} from './AnalysisDashboard'
import {DropZone, Picker} from './Uploader'
import {BatchStatus, Reset} from './Workspace'

function ShelterIntro({batch,loadExamples,busy}:{batch:Batch;loadExamples:()=>void;busy:boolean}) {
  const t=useText()
  const lang=useContext(LanguageContext)
  const {image}=useArtworkSource(samples[0].url)
  const demo=sampleProfile(lang,0)
  const art:Art|undefined=image ? {image,lang,light:.52,draft:{
    colors:defaultColors,name:demo.name,design:'cover',trait:1,date:'',note:'',
    frame:{x:.5,y:.4,zoom:1,enhance:true}
  }} : undefined
  return <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
    <div>
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-emerald-800">
        <HeartHandshake size={21}/>{t('救助者永久免费使用','Free for shelters and rescuers')}
      </div>
      <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{t('给每只毛孩子一张领养海报。','A poster for every pet.')}</h1>
      <p className="mt-4 leading-7 text-stone-600">{t('每只动物一个档案。先放入一只猫或狗的照片，系统会选出候选封面。再补充领养信息，单张或成批下载。','Start with photos of one cat or dog. Review the suggested cover, add adoption details and export one or many posters.')}</p>
      <DropZone add={files=>{if(!busy)batch.add(files)}} className="mt-6 rounded-3xl border-2 border-dashed border-emerald-900/30 bg-white p-6 text-center">
        <p className="font-bold">{t('拖放同一只宠物的照片','Drop photos of one animal')}</p>
        <p className="my-3 text-sm text-stone-600">{t('每档 1–10 张','1–10 per profile')} · JPG / PNG / WebP</p>
        <Picker add={files=>{if(!busy)batch.add(files)}}/>
        {batch.message&&<p role="alert" className="mt-2 text-sm text-red-800">{batch.message}</p>}
      </DropZone>
      <button className="mx-auto mt-4 flex min-h-11 items-center justify-center gap-2 font-semibold hover:underline"
        disabled={busy} onClick={loadExamples}>{t('试用两个示例档案','Try two example profiles')}<ArrowRight size={16}/></button>
      <p className="mt-1 text-center text-xs leading-5 text-stone-600">{t('每档取自同一张示例图的三种构图。','Each example uses three crops of one stock photo.')}</p>
    </div>
    <div className="mx-auto grid w-full max-w-lg place-items-center rounded-[2rem] bg-amber-100/70 p-9">
      {art&&<CanvasArt label={t('领养海报示例','Adoption poster example')} width={640} art={art}
        draw={(canvas,a,w)=>drawAdoption(canvas,a,w,demo)} className="max-w-sm rotate-3 shadow-xl"/>}
    </div>
  </section>
}

type EditorProps={
  pet:Profile; photo:Candidate; batch:Batch; update:(p:Partial<Profile>)=>void
  review:()=>void; save:()=>void; busy:boolean
}
function PosterEditor({pet,photo,batch,update,review,save,busy}:EditorProps) {
  const t=useText()
  const lang=useContext(LanguageContext)
  const {image,failed}=useArtworkSource(photo.url)
  const art=image?portrait(image,photo,pet,lang):undefined
  const {order}=suggested(pet,batch)
  const hint=diagnose(photo.analysis.attrs,t).find(item=>item.review)
  const fields=[
    ['name',t('名字','Pet name'),24,t('名字或昵称','Name or nickname')],
    ['age',t('年龄','Age'),16,t('例如 6 个月','e.g. 6 months')],
    ['location',t('所在地区','Area'),32,t('只写城市或地区','City or district only')],
    ['bio',t('一句介绍','Short introduction'),45,t('只写已确认的信息','Use verified details only')],
    ['contact',t('公开联系渠道','Public contact'),44,t('机构公开账号或邮箱','Public rescue handle or email')]
  ] as const
  return <div className="mt-4 grid items-start gap-5 lg:grid-cols-[1.1fr_1fr] lg:gap-9">
    <div className="rounded-3xl bg-emerald-100/60 p-4 sm:p-6">
      <div className="mx-auto aspect-4/5 max-w-[min(100%,46dvh)]">
        {art?<CanvasArt art={art} label={t('领养海报预览','Adoption poster preview')} window={adoptionWindow}
          draw={(canvas,a,w)=>drawAdoption(canvas,a,w,pet)} className="shadow-md"
          onFrame={frame=>update({frames:{...pet.frames,[photo.id]:frame}})}/>:
          failed?<p role="alert">{t('请换一张封面','Choose another cover')}</p>:null}
      </div>
      <p className="mt-4 text-center text-xs text-emerald-950">{t('可拖动调整 · 免费无水印','Drag to adjust · Free, no watermark')} · 1600 × 2000</p>
    </div>
    <div className="min-w-0 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold">{pet.selected?t('手选封面','Your pick'):t('预计关注度最高','Highest estimate')} · {points(photo)}</p>
        <button onClick={review} className="flex min-h-10 items-center gap-1.5 text-sm font-semibold hover:underline"><ScanEye size={16}/>{t('选片与诊断','Review photos')}</button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {order.map(p=><button key={p.id} aria-pressed={p.id===photo.id} title={points(p)}
          aria-label={photoName(p.number,t)+' · '+points(p)} onClick={()=>update({selected:p.id})}
          className={cn('w-16 shrink-0 rounded-xl border-2 border-transparent p-0.5',p.id===photo.id&&'border-emerald-900')}>
          <PixelMap image={p.analysis.thumbnail}/>
        </button>)}
        {pet.selected!==undefined&&<button className="shrink-0 px-2 text-xs underline" onClick={()=>update({selected:undefined})}>{t('恢复自动选片','Use top estimate')}</button>}
      </div>
      {batch.photos.some(p=>uncertain(p)||p.broken)&&<button className="text-left text-sm text-amber-900 underline" onClick={review}>
        {t('有照片已跳过，点击检查','Some photos were skipped. Review them')}</button>}
      <p className="rounded-xl bg-white p-3 text-sm leading-6 text-stone-700">{hint?.tip??t('检查眼睛是否清晰，分享前留意人物和背景中的隐私信息。','Check focus around the eyes and look for private details in the background.')}</p>
      <div className="grid grid-cols-2 gap-3">
        {fields.map(([key,label,max,placeholder],i)=>pet.example&&key==='contact'?null:
          <label key={key} className={cn('field',i>1&&'col-span-2')}>{label}
            <input type="text" value={pet[key]} autoComplete="off" maxLength={max} placeholder={placeholder}
              onChange={e=>update({[key]:e.target.value})}/>
          </label>)}
      </div>
      <p className="text-xs leading-5 text-stone-600">{pet.example ?
        t('示例图片只演示构图，海报会标注示例档案。真实领养请新建档案。','These crops are examples and will be marked as such. Add a profile for a real animal.') :
        t('这些内容会印在海报上。请使用公开联系方式，不填写住宅地址或私人电话。','These details are printed on the poster. Use a public contact, not a home address or private number.')}</p>
      <ColorChoices value={pet.color} change={color=>update({color})}/>
      {art&&<FrameControls scene={photo.analysis.scene} frame={art.draft.frame}
        update={frame=>update({frames:{...pet.frames,[photo.id]:frame}})}/>}
      <button className="button w-full" onClick={save} disabled={busy||!art}>
        <Download size={17}/>{t('免费下载领养海报','Download free poster')}
      </button>
    </div>
  </div>
}

export function ShelterModeView({batchFor}:{batchFor:Groups}) {
  const [pets,setPets]=useState(()=>[profile()])
  const [selected,setSelected]=useState(pets[0].id)
  const [review,setReview]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState(false)
  const lang=useContext(LanguageContext)
  const t=useText()
  const pet=pets.find(p=>p.id===selected)!
  const batch=batchFor(pet.id)
  const {photo,ready}=suggested(pet,batch)
  const label=(p:Profile)=>p.name.trim()||t('宠物 ','Pet ')+(pets.indexOf(p)+1)
  function update(values:Partial<Profile>){
    setPets(list=>list.map(p=>p.id===pet.id?{...p,...values}:p))
  }
  function visit(id:string) {
    setSelected(id)
    setReview(false)
    setError(false)
  }
  function addPet() {
    const next=profile()
    setPets([...pets,next])
    visit(next.id)
  }
  function dropPet() {
    const next=pets.filter(p=>p.id!==pet.id)
    if (!next.length) next.push(profile())
    batch.clear()
    setPets(next)
    visit(next[0].id)
  }
  async function demo() {
    setBusy(true)
    setError(false)
    try{
      const entries=await exampleProfiles(lang)
      for(const entry of entries) batchFor(entry.pet.id).add(entry.files)
      setPets(entries.map(p=>p.pet))
      visit(entries[0].pet.id)
    }catch{setError(true)}
    finally{setBusy(false)}
  }
  const exportable:Entry[]=[]
  for(const p of pets) {
    const result=suggested(p,batchFor(p.id))
    if(result.ready)exportable.push({pet:p,photo:result.photo})
  }
  async function save(entries:Entry[]) {
    setBusy(true)
    setError(false)
    try{await exportAdoptions(entries,lang)}
    catch{setError(true)}
    finally{setBusy(false)}
  }
  const intro=pets.length===1 && !pet.example && !batch.photos.length && !pet.name && !pet.contact && !pet.bio && !pet.age && !pet.location
  return <section>
    {error&&<p role="alert" className="my-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{t('操作未完成，请重试或单张下载。','Unable to finish. Retry or export just one poster.')}</p>}
    {intro?<ShelterIntro batch={batch} loadExamples={demo} busy={busy}/>:
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">{t('领养海报','Adoption posters')}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button className="button secondary px-4" onClick={addPet} disabled={busy}><Plus size={16}/>{t('添加宠物','Add pet')}</button>
          {pets.length>1&&<button className="button px-4" disabled={busy||exportable.length<2}
            onClick={()=>save(exportable)}><FileArchive size={17}/>{t('批量下载','Download ZIP')} · {exportable.length}/{pets.length}</button>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
        {pets.map((p,i)=><button key={p.id} aria-pressed={pet.id===p.id} onClick={()=>visit(p.id)}
          className={cn('flex min-h-10 max-w-52 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 text-sm font-semibold',pet.id===p.id&&'border-emerald-900 bg-emerald-900 text-white')}>
          <span className="text-xs tabular-nums">{String(i+1).padStart(2,'0')}</span>
          <span className="truncate">{label(p)}</span>
        </button>)}
      </div>
      {pets.length>1&&exportable.length!==pets.length&&<p role="status" className="mt-2 text-sm text-stone-600">
        {t('仅打包有可用封面且已处理完成的档案。','Only finished profiles with a cover are included.')}</p>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <BatchStatus photos={batch.photos}/>
        <div className="flex flex-wrap items-center gap-3">
          {review&&ready&&<button onClick={()=>setReview(false)} className="flex items-center gap-1 text-sm font-bold"><ArrowLeft size={16}/>{t('返回海报','Back to poster')}</button>}
          {!pet.example&&batch.photos.length>0&&batch.photos.length<10&&<Picker add={batch.add} compact/>}
          <Reset clear={dropPet} pet={label(pet)}/>
        </div>
      </div>
      {batch.message&&<p role="alert" className="mt-2 text-sm text-red-800">{batch.message}</p>}
      {!batch.photos.length ? <DropZone add={batch.add} className="my-8 space-y-4 rounded-3xl border-2 border-dashed border-emerald-900/30 bg-white p-10 text-center">
        <p className="font-semibold">{t('为当前宠物选择 1–10 张照片','Choose 1–10 photos of this pet')}</p><Picker add={batch.add}/>
      </DropZone> :
      review||!ready ? <Dashboard key={pet.id} photos={batch.photos}
        chosenId={pet.selected} choose={id=>update({selected:id})} confirm={batch.confirm}
        remove={id=>{
          if(batch.photos.length===1 && pet.example){dropPet();return}
          if(id===pet.selected)update({selected:undefined})
          batch.remove(id)
        }}
        action={()=>setReview(false)} actionName={()=>t('用这张制作领养海报','Use for poster')}/> :
      <PosterEditor key={pet.id} photo={photo} batch={batch} pet={pet} busy={busy} update={update}
        review={()=>setReview(true)} save={()=>save([{pet,photo}])}/>}
    </>}
  </section>
}

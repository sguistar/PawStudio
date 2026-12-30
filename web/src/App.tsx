import {useEffect, useState} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import {CircleHelp, HardDrive, Languages, LockKeyhole, X} from 'lucide-react'
import {cacheApp} from './offline'
import {Owner} from './components/Workspace'
import {ShelterModeView} from './components/ShelterModeView'
import {usePhotos} from './ai/usePhotos'
import {LanguageContext, useText, initialLanguage} from './locale'
import {cn} from './cn'

function Help() {
  const t=useText()
  return <Dialog.Root>
    <Dialog.Trigger className="flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline" aria-label={t('使用说明','How it works')}>
      <CircleHelp size={19}/><span className="hidden sm:inline">{t('使用说明','How it works')}</span>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40"/>
      <Dialog.Popup className="dialog-frame text-sm leading-6">
        <div className="flex items-center justify-between">
          <Dialog.Title className="text-xl font-bold">{t('使用说明','How it works')}</Dialog.Title>
          <Dialog.Close className="round" aria-label={t('关闭说明','Close help')}><X size={20}/></Dialog.Close>
        </div>
        <h3>{t('怎样选片？','How do I pick?')}</h3>
        <p>{t('一次可比较 1–10 张猫狗照片。点缩略图查看，点放大图标检查细节。低信号照片可手动确认。并排比较时会显示当前照片和首选照片，未选定时显示另一张最高分照片。','Try 1–10 photos of the same pet. Review uncertain photos manually. Compare the photo on screen with your pick or the highest-scoring alternative.')}</p>
        <h3>{t('分数代表什么？','What does the score mean?')}</h3>
        <p>{t('模型学习了历史档案浏览热度，可能低估高热度照片。分数相差不到 5 分时建议自己比较。画面细节图只描述局部对比度。','The model estimates past profile attention and can underestimate popular photos. Use your own judgment for close scores. The detail map shows local contrast.')}</p>
        <h3>{t('救助者如何使用？','How does shelter mode work?')}</h3>
        <p>{t('为每只猫狗新建一个档案，检查选片结果，填写可公开的领养信息。可免费逐张下载或批量打包。切换模式不清除当前工作。','Add one profile per pet. Review each cover and include only public adoption information. Export posters for free, individually or in a ZIP. Switching modes keeps your drafts.')}</p>
        <h3>{t('会真的扣款吗？','Will I be charged?')}</h3>
        <p>{t('不会。所有价格和分账均为模拟。工坊可预览三套模板，确认模拟结算后可下载同一张照片的全套成品。','No. Prices, projects and transfers are illustrative. The simulated checkout unlocks a full set for one photo.')}</p>
        <h3>{t('照片会保存吗？','Where do my photos go?')}</h3>
        <p>{t('照片和输入只在本机处理。清空或离开后重置。看到“离线可用”后可断网刷新使用，请先下载要保留的成品。','Photos and edits stay on your device. Clearing or leaving the page resets them. Save downloads before refreshing. Once marked offline ready, the app works without a connection.')}</p>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}

function StudioApp({toggle}:{toggle:()=>void}) {
  const t=useText()
  const {engine,progress,failed,restart,batchFor}=usePhotos()
  const batch=batchFor('owner')
  const [shelter,setShelter]=useState(()=>new URLSearchParams(location.search).get('mode')==='shelter')
  const [visited,setVisited]=useState(shelter)
  function changeMode(next:boolean) {
    setShelter(next)
    if(next)setVisited(true)
    window.scrollTo(0,0)
  }
  const [offline,setOffline]=useState<'online'|'saving'|'ready'|'failed'>('online')
  const [generation,setGeneration]=useState(0)
  useEffect(()=>{
    const reset=()=>setGeneration(g=>g+1)
    window.addEventListener('pagehide',reset)
    return ()=>window.removeEventListener('pagehide',reset)
  },[])
  useEffect(()=>{
    if(!import.meta.env.PROD || !engine || offline!=='online') return
    if(!('serviceWorker' in navigator)) {setOffline('failed');return}
    setOffline('saving')
    cacheApp().then(ok=>setOffline(ok?'ready':'failed')).catch(()=>setOffline('failed'))
  },[engine,offline])

  return <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 sm:px-9">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300/70 py-3 sm:py-4">
      <div className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl"><img src={import.meta.env.BASE_URL+'paw.svg'} className="size-9 sm:size-10" alt=""/>PawStudio</div>
      <nav aria-label={t('选择模式','Choose mode')} className="order-last flex w-full rounded-full bg-stone-200/70 p-1 md:order-none md:w-fit">
        {([false,true] as const).map(value=><button key={String(value)} onClick={()=>changeMode(value)}
          className={cn('min-h-10 flex-1 whitespace-nowrap rounded-full px-4 text-sm font-bold text-stone-600 md:flex-none md:px-6',shelter===value&&'bg-white text-emerald-950 shadow-sm')}
          aria-pressed={shelter===value}>{value?t('救助者模式','Shelter Mode'):t('宠物主人','Pet Owner')}</button>)}
      </nav>
      <div className="flex items-center gap-4 sm:gap-6">
        <button className="flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline" onClick={toggle}><Languages size={17}/>{t('English','中文')}</button>
        <Help/>
      </div>
    </header>
    {!engine&&!failed&&<progress className="h-1 w-full accent-emerald-700" value={progress} max="100" aria-label={t('模型准备进度','Model loading')}/>}
    {failed&&<div role="alert" className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-red-50 p-4 text-sm text-red-900">
      {t('模型启动或推理失败，请检查网络及浏览器兼容性。','Could not start local AI. Check your connection and browser.')}<button className="button secondary" onClick={restart}>{t('重试','Retry')}</button></div>}
    <main key={generation} className={cn('my-auto',batch.photos.length||shelter?'py-5 sm:py-6':'py-8 sm:py-10')}>
      <div hidden={shelter}>{(!shelter||batch.photos.length>0)&&<Owner batch={batch}/>}</div>
      {visited&&<div hidden={!shelter}><ShelterModeView batchFor={batchFor}/></div>}
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-300/70 py-5 text-xs font-medium text-stone-600">
      <span className="flex items-center gap-1.5"><LockKeyhole size={14}/>{t('本机处理 · 不保存原图','On device · No photo storage')}</span>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 tabular-nums" role="status">
          <span className={cn('size-2 rounded-full',failed?'bg-red-600':engine?'bg-emerald-600':'bg-amber-500')}/>
          {failed?t('模型不可用','AI unavailable'):engine?t('本机 AI 就绪','Local AI ready'):progress>=90?t('初始化中','Starting…'):t('加载模型 ','Loading model ')+progress+'%'}
        </div>
        {engine&&<span className="flex items-center gap-1.5" role="status"><HardDrive size={15}/>
          {offline==='ready'?t('离线可用','Offline ready'):offline==='saving'?t('正在缓存离线资源','Saving offline files'):offline==='failed'?t('离线缓存不可用','Offline cache unavailable'):engine}
        </span>}
      </div>
    </footer>
  </div>
}

export default function App() {
  const [lang,setLang]=useState(initialLanguage)
  useEffect(()=>{
    document.documentElement.lang=lang==='zh'?'zh-CN':'en'
    document.title=lang==='zh'?'PawStudio · 宠物照片与公益纪念品':'PawStudio · Pet portraits for good'
  },[lang])
  return <LanguageContext.Provider value={lang}><StudioApp toggle={()=>setLang(lang==='zh'?'en':'zh')}/></LanguageContext.Provider>
}

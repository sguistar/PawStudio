import {useState} from 'react'
import {BadgeCheck, Download, FileArchive, FileText, Medal, PictureInPicture} from 'lucide-react'
import {CanvasArt} from '../studio/CanvasArt'
import {certificate} from '../studio/templates/certificate'
import {sheet} from '../studio/drawing'
import type {Art} from '../studio/design'
import type {DownloadType} from '../studio/export'
import {useText} from '../locale'
import {beneficiaries, money, split, type Receipt} from '../studio/pricing'
import {cn} from '../cn'

function drawProof(canvas:HTMLCanvasElement,art:Art,width:number) {
  certificate(sheet(canvas,width),art,art.draft.receipt!)
}

export function Downloads({art,receipt}:{art:Art;receipt:Receipt}) {
  const [busy,setBusy]=useState<DownloadType>()
  const [failed,setFailed]=useState(false)
  const t=useText()
  async function save(what:DownloadType) {
    setBusy(what)
    setFailed(false)
    try {
      const {savePack}=await import('../studio/export')
      await savePack(art,receipt,what)
    } catch {setFailed(true)}
    finally {setBusy(undefined)}
  }
  const buttons = [
    ['photo',t('当前高清 PNG','HD artwork'),Download],
    ['book',t('成长 PDF','Memory PDF'),FileText],
    ['social',t('社媒三比例','Social crops'),PictureInPicture],
    ['certificate',t('模拟证书','Demo certificate'),Medal]
  ] as const
  return <div className="rounded-3xl bg-emerald-50 p-5">
    <div className="flex gap-4">
      <CanvasArt art={art} draw={drawProof} label={t('模拟证书预览','Demo certificate preview')} width={200} className="w-20 self-start rounded-sm shadow-sm"/>
      <div className="min-w-0 text-sm">
        <h2 className="flex items-center gap-1 text-base font-bold" role="status"><BadgeCheck size={18}/>{t('模拟解锁成功','Demo unlocked')}</h2>
        <p className="mt-1">{beneficiaries(t)[receipt.project]} · {money(split(receipt.currency,receipt.offer).rescue,receipt.currency)}</p>
        <p className="text-xs text-stone-600">{t('模拟分配，未产生实际捐款。','Illustration only. No money moved.')}</p>
        {receipt.offer==='batch'&&<p className="text-xs font-semibold">{receipt.count}{t(' 张照片共用本笔分账',' photos share this one allocation')}</p>}
        <p className="mt-1 break-all font-mono text-xs">{receipt.id}</p>
      </div>
    </div>
    {receipt.offer==='batch'&&<p className="mt-3 text-sm">{t('下方下载仅含当前照片。返回选片，选择同批其他照片继续制作。','Downloads are for this photo. Go back to open the other unlocked photos.')}</p>}
    <button className="button mt-4 w-full" disabled={!!busy} onClick={()=>save('all')}>
      <FileArchive size={18}/>{busy==='all'?t('正在打包…','Preparing…'):t('下载全套 ZIP','Download all · ZIP')}
    </button>
    <div className="mt-2 grid grid-cols-2 gap-2">
      {buttons.map(([key,title,Icon])=><button key={key} disabled={!!busy} onClick={()=>save(key)}
        className={cn('button secondary px-2 text-xs sm:text-sm')}>
        <Icon size={15}/>{busy===key?t('生成中…','Preparing…'):title}
      </button>)}
    </div>
    {failed&&<p role="alert" className="mt-2 text-sm text-red-800">{t('未能完成导出，请尝试单独下载。','Export failed. Try downloading one item at a time.')}</p>}
    <p className="mt-3 text-xs leading-5 text-stone-600">{t('可反复编辑并下载。清空或刷新前请保存文件。','Edit and download again. Save your files before clearing or refreshing.')}</p>
  </div>
}

import {useState} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import {ArrowRight, Check, Coffee, HeartPulse, House, X} from 'lucide-react'
import {useText} from '../locale'
import {beneficiaries, issueReceipt, money, prices, split, type Currency,
  type Project, type Method, type Offer, type Receipt} from '../studio/pricing'
import {cn} from '../cn'

const projects = ['meals','vet','foster'] as const
const icons = {meals:Coffee, vet:HeartPulse, foster:House}

export function Allocation({currency,project,offer}:{currency:Currency;project?:Project;offer:Offer}) {
  const t=useText()
  const amounts=split(currency,offer)
  const fee = currency==='USD' ? 30 + Math.round(amounts.total*29/1000) : 100 + Math.round(amounts.total*3/100)
  const parts = [
    [70, project ? beneficiaries(t)[project] : t('自选救助项目','Your rescue project'),amounts.rescue,'bg-emerald-800'],
    [20,t('PetFinder.my 平台支持','PetFinder.my support'),amounts.platform,'bg-emerald-400'],
    [10,t('支付与运营预留','Fees & operations'),amounts.reserve,'bg-amber-400']
  ] as const
  return <>
    <div className="my-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
      {parts.map(([share,,,color])=><div key={share} className={color} style={{flex:share}}/>)}
    </div>
    <dl className="space-y-1.5 text-sm tabular-nums">
      {parts.map(([share,title,amount,color])=><div key={share} className="flex items-center justify-between gap-3">
        <dt className="flex min-w-0 items-center gap-2"><span className={cn('size-2 shrink-0 rounded-full',color)}/>
          <span className="font-bold">{share}%</span>{title}</dt>
        <dd className="shrink-0 font-medium">{money(amount,currency)}</dd>
      </div>)}
    </dl>
    <p className="mt-3 border-t border-emerald-900/15 pt-2 text-sm leading-5">
      {t('预留中预计支付','Estimated fee from reserve')} {money(fee,currency)}
      {currency==='USD'?' (2.9% + $0.30)':' (FPX 3% + RM1)'} · {t('剩余','Left')} {money(amounts.reserve-fee,currency)}
    </p>
  </>
}

export function Checkout({complete,eligible}:{complete:(receipt:Receipt)=>void; eligible:number}) {
  const t=useText()
  const [currency,setCurrency]=useState<Currency>('USD')
  const [method,setMethod]=useState<Method>('Stripe')
  const [project,setProject]=useState<Project>('meals')
  const [limited,setLimited]=useState(false)
  const [pack,setPack]=useState(false)
  const offer:Offer=pack && eligible>=3 ? 'batch':'single'
  const count=offer==='batch'?eligible:1
  const price=money(prices[offer][currency],currency)
  const [open,setOpen]=useState(false)

  function submit() {
    const receipt = issueReceipt(project, currency, method, offer, count)
    if (!receipt) { setLimited(true); return }
    setOpen(false)
    complete(receipt)
  }

  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <section className="rounded-3xl bg-emerald-50 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">{t('模拟分账','Simulated allocation')}</h2>
        <div className="flex rounded-full bg-white p-1">
          {(['USD','MYR'] as const).map(code=><button key={code}
            aria-pressed={currency===code} className={cn('rounded-full px-3 py-1.5 text-xs font-bold',currency===code&&'bg-emerald-900 text-white')}
            onClick={()=>{setCurrency(code);setMethod(code==='USD'?'Stripe':'FPX')}}>{code}</button>)}
        </div>
      </div>
      {eligible>=3 && <fieldset className="mt-3 grid grid-cols-2 gap-2">
        <legend className="sr-only">{t('解锁范围','Choose a set')}</legend>
        {(['single','batch'] as const).map(key=><label key={key} className="option flex-col p-2">
          <input className="sr-only" type="radio" name="offer" checked={offer===key} onChange={()=>setPack(key==='batch')}/>
          <span>{key==='single'?t('仅这张','This photo'):t('同批 ','All ')+eligible+t(' 张',' photos')}</span>
          <b>{money(prices[key][currency],currency)}</b>
        </label>)}
      </fieldset>}
      {offer==='batch'&&<p className="mt-2 text-xs leading-5">{t('只含当前已确认且尚未解锁的照片。逐张编辑和下载，整批共用一次模拟分账。','Includes only the current eligible, locked photos. Edit each separately. One allocation for the entire batch.')}</p>}
      <Allocation currency={currency} offer={offer}/>
      <Dialog.Trigger className="button mt-5 w-full" onClick={()=>setLimited(false)}>
        {t('模拟解锁','Simulate unlock')} · {price} <ArrowRight size={17}/>
      </Dialog.Trigger>
      <p className="mt-2 text-center text-xs leading-5 text-stone-600">{t('演示价格，不会扣款或捐款。','Demo price. No payment or donation is made.')}</p>
    </section>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-40 bg-emerald-950/50"/>
      <Dialog.Popup className="dialog-frame">
        <div className="flex items-center justify-between gap-3">
          <Dialog.Title className="text-2xl font-bold">{t('模拟结算','Simulated checkout')}</Dialog.Title>
          <Dialog.Close className="round" aria-label={t('关闭结算','Close checkout')}><X size={19}/></Dialog.Close>
        </div>
        <Dialog.Description className="mt-2 text-pretty text-sm leading-6 text-stone-600">
          {t('仅演示资金分配。项目为虚拟示例，无真实收款、捐赠或支付信息采集。','These are illustrative projects. No money moves and no payment details are collected.')}
        </Dialog.Description>
        <fieldset className="mt-5">
          <legend className="mb-2 font-semibold">{t('选择一个救助项目','Choose a cause')}</legend>
          <div className="grid grid-cols-3 gap-2">
            {projects.map(id=>{
              const Icon=icons[id]
              return <label className="option min-h-24 flex-col gap-2 px-1 py-2 text-center" key={id}>
                <input className="sr-only" name="cause" type="radio" checked={project===id} onChange={()=>setProject(id)}/>
                <Icon size={21}/>{beneficiaries(t)[id]}
              </label>
            })}
          </div>
        </fieldset>
        <fieldset className="my-5">
          <legend className="mb-2 font-semibold">{t('模拟支付方式','Demo method')}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['Stripe','FPX'] as const).map(id=><label key={id} className="option gap-2 py-3">
              <input type="radio" className="sr-only" name="method" checked={method===id}
                onChange={()=>{setMethod(id);setCurrency(id==='FPX'?'MYR':'USD')}}/>
              {method===id && <Check size={16}/>}{id} · {id==='FPX'?'MYR':'USD'}
            </label>)}
          </div>
        </fieldset>
        <div className="flex justify-between gap-2 font-bold"><span>{offer==='single'?t('单张照片 · 全套成品','One photo · Full set'):count+t(' 张 · 一次模拟分账',' photos · One allocation')}</span><span>{price}</span></div>
        <Allocation currency={currency} project={project} offer={offer}/>
        <p className="mt-3 text-xs leading-5 text-stone-600">{t('试点设想：平台核对订单和退款后，按月向已验证的救助机构结算。','Pilot proposal: a collector would reconcile refunds and settle monthly with verified rescue partners.')}</p>
        <p className="mt-2 text-xs leading-5 text-stone-600">{t('当前批次内可反复编辑和下载，清空或刷新后重置。两种定价独立，非实时汇率。','Edit and download again until you clear or reload. Prices are illustrative and set independently.')}</p>
        {limited&&<p className="mt-2 text-sm text-red-800" role="alert">{t('模拟次数较多，请稍等 30 秒后再试。','Please wait 30 seconds before another demo checkout.')}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Dialog.Close className="button secondary">{t('取消','Cancel')}</Dialog.Close>
          <button className="button grow" onClick={submit}>{t('确认模拟支付','Confirm simulation')} · {price}</button>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}

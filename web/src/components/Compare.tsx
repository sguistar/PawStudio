import { Dialog } from '@base-ui/react/dialog'
import { Check, Columns2, X } from 'lucide-react'
import { points, scoreGap, type Candidate } from '../ai/inference'
import { photoName, useText } from '../locale'
import { cn } from '../cn'

type Props = {first:Candidate; second:Candidate; chosen?:number; onPick:(id:number)=>void}
export function Compare({first, second, chosen, onPick}: Props) {
  const t=useText()
  return <Dialog.Root>
    <Dialog.Trigger className="button secondary gap-2 px-4">
      <Columns2 size={17}/>{t('并排比较','Compare')}
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60"/>
      <Dialog.Popup className="dialog-frame max-w-5xl bg-stone-50">
        <header className="flex items-center justify-between">
          <Dialog.Title className="text-xl font-bold">{t('比较照片','Compare photos')}</Dialog.Title>
          <Dialog.Close className="round" aria-label={t('关闭比较','Close comparison')}><X size={19}/></Dialog.Close>
        </header>
        <Dialog.Description className="mb-4 mt-1 text-sm leading-6 text-stone-600">
          {scoreGap(first,second) < 5 ? t('分数接近，优先看眼神、清晰度和表情。','The scores are close. Look at the eyes, focus and expression.') :
            t('分数仅供参考。看看哪张更能表现它的特点。','Which photo captures their character best?')}
        </Dialog.Description>
        <div className="grid gap-4 sm:grid-cols-2">
          {[first,second].map(photo => <section key={photo.id} className="min-w-0">
            <img alt={photoName(photo.number,t)} src={photo.url}
              className="h-[26dvh] w-full rounded-2xl bg-stone-900 object-contain sm:h-[50dvh]"/>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="text-sm font-medium tabular-nums">{photoName(photo.number,t)}
                <span className="block text-stone-600 sm:ml-2 sm:inline">{points(photo)} / 100</span>
              </div>
              <Dialog.Close className={cn('button min-h-11 px-4',chosen===photo.id && 'secondary')}
                aria-label={t('选定','Choose ')+photoName(photo.number,t)} onClick={()=>onPick(photo.id)}>
                {chosen===photo.id ? <><Check size={16}/>{t('已选定','Selected')}</> : t('选这张','Pick this one')}
              </Dialog.Close>
            </div>
          </section>)}
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}

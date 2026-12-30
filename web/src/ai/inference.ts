import type { Engine } from './onnxSession'
import type {Scene} from '../studio/smartCrop'
import type {Text} from '../locale'
import gate from './gate.json'

export type Analysis = {
  score: number; attrs: number[]; pet: number; ms: number; totalMs: number; engine: Engine
  thumbnail: ImageData
  scene: Scene
}
export interface Photo {
  id: number
  group: string
  number: number
  file: Blob
  sampleName?: string
  url: string
  analysis?: Analysis
  confirmed?: boolean
  broken?: boolean
}

export const uncertain = (photo: Photo) =>
  !photo.confirmed && photo.analysis !== undefined && photo.analysis.pet < gate.threshold

export type Candidate = Photo & { analysis: Analysis }
const tenths = (p: Candidate) => Math.round(p.analysis.score * 10)
export const points = (p: Candidate) => (tenths(p) / 10).toFixed(1)
export const scoreGap = (a: Candidate, b: Candidate) => Math.abs(tenths(a) - tenths(b)) / 10

export function ranked(photos: Photo[]) {
  return photos.filter((p): p is Candidate => !!p.analysis && !uncertain(p))
    .sort((a, b) => tenths(b) - tenths(a) || a.id - b.id)
}

export function diagnose(values: number[], t: Text) {
  const captions: Record<string, [string, string]> = {
    'Subject Focus': [t('主体对焦','Focus'),t('请放大确认眼睛和毛发的细节。','Zoom in on eyes and fur.')],
    Eyes: [t('眼神','Gaze'),t('试着在镜头旁轻声呼唤，等它看向你。','Call softly from beside the lens and wait for eye contact.')],
    Face: [t('脸部','Face'),t('换到宠物眼睛的高度，把脸部拍完整。','Get down to eye level and include the entire face.')],
    Near: [t('主体大小','Distance'),t('可以走近一点，保留耳朵与下巴周围的空间。','Move closer, leaving room around ears and chin.')],
    Action: [t('动作','Action'),t('请自行检查抓拍时姿态是否自然。','Check that the pose looks natural.')],
    Accessory: [t('配饰','Accessories'),t('检查配饰是否抢走注意力。','Check if accessories distract from the face.')],
    Group: [t('多宠同框','Group'),t('单宠档案建议只保留主角。','Try a solo portrait for an individual listing.')],
    Collage: [t('拼图','Collage'),t('单张照片更容易看清宠物的样子。','Use a single frame to make the subject easier to see.')],
    Human: [t('人物入镜','People'),t('分享前检查是否需要裁掉人物或个人信息。','Consider cropping out people or personal details before sharing.')],
    Occlusion: [t('遮挡','Obstruction'),t('尝试换个角度，让脸部避开前景遮挡。','Shift the camera to keep the face clear of obstructions.')],
    Info: [t('文字元素','Text'),t('检查画面中是否有不希望公开的文字。','Check for text you may want to keep private.')],
    Blur: [t('清晰度','Blur'),t('放大检查眼睛边缘，必要时在明亮处重新拍摄。','Check the eyes up close. Retake in brighter light if needed.')]
  }
  return __MODEL__.labels.map((key, i) => {
    const [name, tip] = captions[key]
    const manual = key === 'Action' || key === 'Subject Focus'
    const review = ['Eyes','Face','Near'].includes(key) ? values[i] < .55 : values[i] > .5
    return {key, name, tip, manual, review: !manual && review}
  })
}

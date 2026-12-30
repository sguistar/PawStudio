import {inspectScene} from '../studio/smartCrop'

const { side, scale, mean, std } = __MODEL__
const canvas = new OffscreenCanvas(side, side)
const ctx = canvas.getContext('2d', { willReadFrequently: true })!
const plane = side * side
const thumbSide = 192
const thumb = new OffscreenCanvas(thumbSide, thumbSide)
const small = thumb.getContext('2d', {willReadFrequently:true})!

// Match the OpenCV bilinear stretch in the notebook. Preview keeps the original aspect.
export async function preprocess(file: Blob) {
  const photo = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, side, side)
    ctx.drawImage(photo, 0, 0, side, side)
    // Reuse the decoded source for the filmstrip without distorting the image.
    const crop = Math.min(photo.width, photo.height)
    small.clearRect(0, 0, thumbSide, thumbSide)
    small.drawImage(photo, (photo.width-crop)/2, (photo.height-crop)/2, crop, crop,
      0, 0, thumbSide, thumbSide)
  } finally {
    photo.close()
  }
  const image = ctx.getImageData(0, 0, side, side)
  const rgba = image.data
  const pixels = new Float32Array(3 * plane)
  for (let c = 0; c < 3; c++) {
    const offset = c * plane, m = mean[c], divisor = std[c]
    for (let i = 0; i < plane; i++)
      pixels[offset + i] = (rgba[i * 4 + c] / scale - m) / divisor
  }
  return {pixels, scene: inspectScene(image), thumbnail: small.getImageData(0, 0, thumbSide, thumbSide)}
}

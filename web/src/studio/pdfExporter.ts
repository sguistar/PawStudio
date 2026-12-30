import {jsPDF} from 'jspdf'
import type {Art} from './design'
import {sheet} from './drawing'
import {memory} from './templates/memory'
import {renderDesign} from './templates'

export function memoryBook(art: Art) {
  const page = document.createElement('canvas')
  const pdf = new jsPDF({unit:'mm', format:[160,200], compress:true})
  pdf.setProperties({title:'PawStudio · Memory book', creator:'PawStudio'})
  renderDesign(page, art, 1600, false)
  pdf.addImage(page.toDataURL('image/jpeg',0.94),'JPEG',0,0,160,200)
  pdf.addPage()
  memory(sheet(page,1600),art)
  pdf.addImage(page.toDataURL('image/jpeg',0.94),'JPEG',0,0,160,200)
  page.width=0
  return pdf.output('blob')
}

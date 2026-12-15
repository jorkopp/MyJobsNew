// Uploads a resume file.
import { http } from './http'

const TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
}

export async function uploadResume(file) {
  const type = TYPES[file.name.split('.').pop().toLowerCase()]
  if (!type) throw new Error('Please choose a PDF, Word (.docx) or .txt file.')
  const { data } = await http.post('/resume', file, { headers: { 'Content-Type': type } })
  return data.resumeText
}

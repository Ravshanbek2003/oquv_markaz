import fs from 'fs'
import path from 'path'

export const deleteFile = (filename?: string | null) => {
  try {
    filename = path.basename(URL.parse(filename || '')?.pathname || '') || undefined
    if (typeof filename !== 'string' || /[*?<>|]/.test(filename)) {
      return
    }

    const baseDirectory = path.join(__dirname, '..', '..', 'public', 'uploads')
    const filePath = path.join(baseDirectory, filename)

    if (!filePath.startsWith(baseDirectory)) {
      return
    }

    if (fs.existsSync(filePath)) {
      fs.rmSync(filePath, {recursive: true, force: true})
    }
  } catch (error) {
    console.warn(error)
    return
  }
}

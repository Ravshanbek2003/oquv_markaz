import {randomUUID} from 'crypto'
import fs from 'fs'
import {ReasonPhrases, StatusCodes} from 'http-status-codes'
import multer from 'multer'
import path from 'path'

import {HttpException} from './http-exception'

if (!fs.existsSync('./public/uploads')) {
  fs.mkdirSync('./public/uploads', {recursive: true})
}

const storage = multer.diskStorage({
  destination: (_, file, cb) => {
    if (file.fieldname === 'file') {
      cb(null, './public/uploads')
    }
  },
  filename: (_, file, cb) => {
    if (file.fieldname === 'file') {
      cb(null, `${randomUUID()}${path.extname(file.originalname)}`)
    }
  },
})

const checkFileType = (file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const filetypes = /jpeg|png|jpg|gif|avif|svg|jfif|bmp|xls|xlsx/
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase())
  const mimetype = filetypes.test(file.mimetype)

  if (mimetype && extname) {
    cb(null, true)
  } else {
    cb(new HttpException(StatusCodes.UNPROCESSABLE_ENTITY, ReasonPhrases.UNPROCESSABLE_ENTITY, 'unsupported_file_type'))
  }
}

const uploadFile = multer({
  storage,
  limits: {fileSize: 20 * 1024 * 1024},
  fileFilter: (_, file, cb) => {
    checkFileType(file, cb)
  },
})

export = uploadFile

import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {HttpException} from '../utils/http-exception'

export const upload = (req: Request, res: Response, next: NextFunction) => {
  try {
    const uploadedFile = req.file
    if (!uploadedFile) {
      next(new HttpException(StatusCodes.UNPROCESSABLE_ENTITY, ReasonPhrases.UNPROCESSABLE_ENTITY, 'file_not_provided'))
      return
    }

    const apiUrl = process.env.API_URL || `http://localhost:${process.env.PORT}`
    const url = apiUrl + `/uploads/${uploadedFile.filename}`
    res.status(StatusCodes.OK).json({url})
  } catch (error: any) {
    next(error)
  }
}

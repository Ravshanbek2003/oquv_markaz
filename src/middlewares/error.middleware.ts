import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {HttpException} from '../utils/http-exception'

export const errorMiddleware = (error: HttpException, _: Request, res: Response, next: NextFunction) => {
  try {
    const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR
    const statusMsg = error.statusMsg || ReasonPhrases.INTERNAL_SERVER_ERROR
    const msg = error.msg || error.message || ReasonPhrases.GATEWAY_TIMEOUT
    res.status(statusCode).json({
      success: false,
      status: {
        code: statusCode,
        msg: statusMsg,
      },
      msg,
    })
    return
  } catch (err) {
    return next(err)
  }
}

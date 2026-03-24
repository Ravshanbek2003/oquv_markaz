import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {User} from '../models'
import {HttpException} from '../utils/http-exception'
import {JwtHelpers} from '../utils/jwt-helpers'

export const auth =
  (force = true) =>
  async (req: Request, _: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization?.replace(/bearer/gi, '').trim()
      if (!token) {
        next(force ? new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'unauthorized') : undefined)
        return
      }
      const decoded = JwtHelpers.verify(token)
      if (!decoded?.id) {
        next(force ? new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'unauthorized') : undefined)
        return
      }
      const user = await User.findById(decoded.id, '+password')

      if (!user) {
        next(force ? new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'unauthorized') : undefined)
        return
      }
      req.body.user = user
      next()
    } catch (error: any) {
      next(force ? error : undefined)
    }
  }

import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Branch} from '../models'
import {checkBranches} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const useBranch =
  (from: 'query' | 'params' | 'body' = 'query') =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.body?.user) {
        next(new HttpException(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED, 'unauthorized'))
        return
      }
      const id = from !== 'params' ? req[from].branch : req.params.id
      const branch = await Branch.findById(id).lean()
      if (!branch) {
        next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'branch_not_found'))
        return
      }
      checkBranches(req.body.user, id)
      req.body.branch = branch._id
      next()
    } catch (error: any) {
      next(error)
    }
  }

import {body, param, query, validationResult} from 'express-validator'
import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {HttpException} from '../utils/http-exception'

export const validate = (req: Request, _: Response, next: NextFunction) => {
  const errors = validationResult(req)
  if (errors.isEmpty()) {
    next()
    return
  }
  next(new HttpException(StatusCodes.UNPROCESSABLE_ENTITY, ReasonPhrases.UNPROCESSABLE_ENTITY, errors.array()[0].msg))
  return
}

export const byIdV = (from: 'param' | 'body' | 'query' = 'param', field: string = 'id') => [
  {param, body, query}[from](field, `please_enter_${field}`).notEmpty().isUUID(),
]

export const branchV = (from: 'body' | 'param' | 'query' = 'query') => [
  {param, body, query}
    [from](from === 'param' ? 'id' : 'branch', `please_enter_${from === 'param' ? 'id' : 'branch'}`)
    .notEmpty()
    .isUUID(),
]

export const queryArray = (field: string, message: string, type: 'number' | 'uuid') =>
  query(field, message).custom(value => {
    const values: string[] = value.split(',')
    const isUUID =
      /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/i
    if (type === 'uuid') {
      return values.every(uuid => isUUID.test(uuid))
    } else {
      return values.some(num => !Number.isNaN(Number(num)))
    }
  })

import {body, param} from 'express-validator'

import {Status} from '../constants'

export const addBranchV = () => [body('title', 'please_enter_title').notEmpty().isString()]

export const editBranchV = () => [
  param('id', 'please_enter_id').isUUID(),
  body('title', 'please_enter_title').optional().isString(),
  body('status', 'please_enter_status').optional().isIn([Status.ACTIVE, Status.INACTIVE]),
]

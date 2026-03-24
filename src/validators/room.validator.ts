import {body, param} from 'express-validator'

export const addRoomV = () => [
  body('title', 'please_enter_title').notEmpty().isString(),
  body('branch', 'please_enter_branch').notEmpty().isUUID(),
]

export const editRoomV = () => [
  param('id', 'please_enter_id').isUUID(),
  body('title', 'please_enter_title').optional().isString(),
]

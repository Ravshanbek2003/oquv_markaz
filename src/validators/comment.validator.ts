import {body, param, query} from 'express-validator'

export const allCommentsV = () => [query('student', 'please_enter_student').isUUID()]

export const addCommentV = () => [
  body('message', 'please_enter_message').notEmpty().isString(),
  body('student', 'please_enter_student').isUUID(),
]

export const editCommentV = () => [
  param('id', 'please_enter_id').isUUID(),
  body('message', 'please_enter_message').optional().isString(),
]

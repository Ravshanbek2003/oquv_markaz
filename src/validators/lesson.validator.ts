import {body} from 'express-validator'

export const moveLessonV = () => [
  body('group', 'please_enter_group').notEmpty().isUUID(),
  body('date', 'please_enter_date').notEmpty().isDate(),
  body('newDate', 'please_enter_new_date').notEmpty().isDate(),
]

export const cancelRestoreV = () => [
  body('group', 'please_enter_group').notEmpty().isUUID(),
  body('date', 'please_enter_date').notEmpty().isDate(),
]

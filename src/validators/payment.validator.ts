import {body, query} from 'express-validator'

export const addPaymentV = () => [
  body('group', 'please_enter_group').notEmpty().isUUID(),
  body('student', 'please_enter_student').notEmpty().isUUID(),
  body('date', 'please_enter_date').notEmpty().isDate(),
  body('amount', 'please_enter_amount').notEmpty().isNumeric(),
  body('method', 'please_enter_method').optional().isString(),
  body('comment', 'please_enter_comment').optional().isString(),
]

export const getIncomeV = () => [
  query('teacher', 'please_enter_teacher').optional().isUUID(),
  query('group', 'please_enter_group').optional().isUUID(),
  query('startDate', 'please_enter_start_date').optional().isDate(),
  query('endDate', 'please_enter_end_date').optional().isDate(),
]

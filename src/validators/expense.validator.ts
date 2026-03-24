import {body, param, query} from 'express-validator'

export const addExpenseV = () => [
  body('description', 'please_enter_description').notEmpty().isString(),
  body('date', 'please_enter_date').notEmpty().isDate(),
  body('category', 'please_enter_category').isUUID(),
  body('employee', 'please_enter_employee').isUUID(),
  body('amount', 'please_enter_amount').isNumeric(),
  body('paymentMethod', 'please_enter_paymentMethod').isString(),
]

export const allExpensesV = () => [
  query('employee', 'please_enter_employee').optional().isUUID(),
  query('startDate', 'please_enter_startDate').optional().isDate(),
  query('endDate', 'please_enter_endDate').optional().isDate(),
]

export const editExpenseV = () => [
  param('id', 'please_enter_id').isUUID(),
  body('description', 'please_enter_description').optional().isString(),
  body('date', 'please_enter_date').optional().isDate(),
  body('category', 'please_enter_category').optional().isUUID(),
  body('paymentMethod', 'please_enter_paymentMethod').optional().isString(),
]

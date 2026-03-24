import {body, query} from 'express-validator'

import {AttendanceStatus} from '../constants'

export const getAttendanceV = () => [
  query('group', 'please_enter_group').notEmpty().isUUID(),
  query('year', 'please_enter_year').optional().isNumeric(),
  query('month', 'please_enter_month').optional().isNumeric(),
]

export const setAttendanceV = () => [
  body('student', 'please_enter_student').notEmpty().isUUID(),
  body('group', 'please_enter_group').notEmpty().isUUID(),
  body('date', 'please_enter_date').notEmpty().isDate(),
  body('status', 'please_enter_status').notEmpty().isIn(Object.values(AttendanceStatus)),
]

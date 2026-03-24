import {body} from 'express-validator'

import {Status} from '../constants'
import {queryArray} from './index'

export const addGroupV = () => [
  body('name', 'please_enter_name').notEmpty().isString(),
  body('room', 'please_enter_room').notEmpty().isUUID(),
  body('course', 'please_enter_course').notEmpty().isUUID(),
  body('teacher', 'please_enter_teacher').notEmpty().isUUID(),
  body('days', 'please_enter_days').notEmpty().isArray({min: 1}),
  body('days.*', 'please_enter_days').notEmpty().isInt({min: 0, max: 6}),
  body('startTime', 'please_enter_start_time')
    .notEmpty()
    .isInt({min: 0, max: 24 * 60}),
  body('startDate', 'please_enter_start_date').notEmpty().isDate(),
  body('endDate', 'please_enter_end_date').notEmpty().isDate(),
]

export const editGroupV = () => [
  body('name', 'please_enter_name').optional().isString(),
  body('room', 'please_enter_room').optional().isUUID(),
  body('course', 'please_enter_course').optional().isUUID(),
  body('teacher', 'please_enter_teacher').optional().isUUID(),
  body('status', 'please_enter_status').optional().isIn([Status.ACTIVE, Status.INACTIVE]),
  body('days', 'please_enter_days').optional().isArray({min: 1}),
  body('days.*', 'please_enter_days').optional().isInt({min: 0, max: 6}),
  body('startTime', 'please_enter_start_time')
    .optional()
    .isInt({min: 0, max: 24 * 60}),
  body('startDate', 'please_enter_start_date').optional().isDate(),
  body('endDate', 'please_enter_end_date').optional().isDate(),
]

export const addStudentsV = () => [
  body('students', 'please_enter_students').notEmpty().isArray({min: 1}),
  body('students.*', 'please_enter_students').notEmpty().isUUID(),
  body('startDate', 'please_enter_start_date').notEmpty().isDate(),
]

export const getGroupsV = () => [
  queryArray('status', 'please_enter_status', 'number').optional(),
  queryArray('teacher', 'please_enter_teacher', 'uuid').optional(),
  queryArray('course', 'please_enter_course', 'uuid').optional(),
  queryArray('room', 'please_enter_room', 'uuid').optional(),
]

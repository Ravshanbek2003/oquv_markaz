import {body, query} from 'express-validator'

import {Status, StudyStatus} from '../constants'
import {queryArray} from './index'

export const addStudentV = () => [
  body('fullName', 'please_enter_full_name').notEmpty().isString(),
  body('phoneNumber', 'please_enter_phone_number').notEmpty().isNumeric(),
  body('birthday', 'please_enter_birthday').optional().isDate(),
  body('gender', 'please_enter_gender').optional().isString(),
  body('parentPhone', 'please_enter_parent_phone').optional().isNumeric(),
  body('group', 'please_enter_group').optional().isUUID(),
  body('startDate', 'please_enter_start_date').optional().isDate(),
]

export const editStudentV = () => [
  body('fullName', 'please_enter_full_name').optional().isString(),
  body('phoneNumber', 'please_enter_phone_number').optional().isNumeric(),
  body('birthday', 'please_enter_birthday').optional().isDate(),
  body('gender', 'please_enter_gender').optional().isString(),
  body('status', 'please_enter_status').optional().isIn([Status.INACTIVE, Status.ACTIVE]),
  body('parentPhone', 'please_enter_phone_parent_phone').optional().isNumeric(),
]

export const setGroupV = () => [
  body('action', 'please_enter_action').notEmpty().isIn(['add', 'set']),
  body('group', 'please_enter_group').notEmpty().isUUID(),
  body('startDate', 'please_enter_start_date')
    .optional()
    .custom((value, {req}) => req.body.action !== 'add' || !!value)
    .isDate(),
  body('status', 'please_enter_status')
    .optional()
    .custom((value, {req}) => req.body.action !== 'set' || !!value)
    .isIn(Object.values(StudyStatus)),
]

export const getStudentsV = () => [
  query('search', 'please_enter_search').optional().isString(),
  query('page', 'please_enter_page').optional().isNumeric(),
  query('perPage', 'please_enter_per_page').optional().isNumeric(),
  queryArray('group', 'please_enter_group', 'uuid').optional(),
  queryArray('course', 'please_enter_curse', 'uuid').optional(),
  queryArray('teacher', 'please_enter_teacher', 'uuid').optional(),
  queryArray('status', 'please_enter_status', 'number').optional(),
  queryArray('study', 'please_enter_study', 'number').optional(),
]

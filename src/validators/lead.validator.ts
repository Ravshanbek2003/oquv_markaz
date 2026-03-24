import {body, query} from 'express-validator'

import {Status} from '../constants'
import {queryArray} from './index'

export const addLeadV = () => [
  body('fullName', 'please_enter_full_name').notEmpty().isString(),
  body('phoneNumber', 'please_enter_phone_number').isNumeric().notEmpty(),
  body('section', 'please_enter_section').notEmpty().isUUID(),
  body('source', 'please_enter_source').optional().isUUID(),
]

export const getLeadsV = () => [
  queryArray('section', 'please_enter_section', 'uuid').optional(),
  queryArray('source', 'please_enter_source', 'uuid').optional(),
  queryArray('status', 'please_enter_status', 'number').optional(),
  query('search', 'please_enter_search').optional().isString(),
  query('page', 'please_enter_page').optional().isNumeric(),
  query('perPage', 'please_enter_per_page').optional().isNumeric(),
]

export const editLeadV = () => [
  body('fullName', 'please_enter_full_name').optional().isString(),
  body('phoneNumber', 'please_enter_phone_number').optional().isNumeric(),
  body('section', 'please_enter_section').optional().isUUID(),
  body('source', 'please_enter_source').optional().isUUID(),
  body('status', 'please_enter_status').optional().isIn([Status.INACTIVE, Status.ACTIVE]),
]

export const leadToGroupV = () => [
  body('group', 'please_enter_group').optional().isUUID(),
  body('startDate', 'please_enter_start_date').optional().isDate(),
]

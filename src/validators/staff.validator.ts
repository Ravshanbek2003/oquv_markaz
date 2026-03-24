import {body, param} from 'express-validator'

import {Permission, Role, Status} from '../constants'

export const addStaffV = () => [
  body('fullName', 'please_enter_full_name').notEmpty().isString(),
  body('phoneNumber', 'please_enter_phone_number').notEmpty().isNumeric(),
  body('password', 'please_enter_password').notEmpty().isLength({min: 6}),
  body('branches', 'please_enter_branches').isArray({min: 1}),
  body('branches.*', 'please_enter_branches').isUUID(),
  body('telegram', 'please_enter_telegram').optional().isString(),
  body('avatar', 'please_enter_avatar').optional().isURL({require_tld: false, require_host: true}),
  body('role', 'please_enter_role').notEmpty().isIn([Role.TEACHER, Role.ADMIN]),
  body('percent', 'please_enter_percent').optional().isNumeric(),
  body('permissions', 'please_enter_permissions').optional().isArray(),
  body('permissions.*.name', 'please_enter_permission').optional().isIn(Object.values(Permission)),
  body('permissions.*.branch', 'please_enter_permission').optional().isUUID(),
]

export const editStaffV = () => [
  param('id', 'please_enter_id').notEmpty().isUUID(),
  body('fullName', 'please_enter_full_name').optional().isString(),
  body('phoneNumber', 'please_enter_phone_number').optional().isNumeric(),
  body('password', 'please_enter_password').optional().isLength({min: 6}),
  body('branches', 'please_enter_branches').optional().isArray({min: 1}),
  body('branches.*', 'please_enter_branches').optional().isUUID(),
  body('telegram', 'please_enter_telegram').optional().isString(),
  body('avatar', 'please_enter_avatar').optional().isURL({require_tld: false, require_host: true}),
  body('role', 'please_enter_role').optional().isIn([Role.TEACHER, Role.ADMIN]),
  body('status', 'please_enter_status').optional().isIn([Status.INACTIVE, Status.ACTIVE]),
  body('percent', 'please_enter_percent').optional().isNumeric(),
  body('permissions', 'please_enter_permissions').optional().isArray(),
  body('permissions.*.name', 'please_enter_permission').optional().isIn(Object.values(Permission)),
  body('permissions.*.branch', 'please_enter_permission').optional().isUUID(),
]

import {body, query} from 'express-validator'

export const getNotificationsV = () => [query('type', 'please_enter_type').optional().isIn(['new', 'all'])]

export const addNotificationV = () => [
  body('title', 'please_enter_title').notEmpty().isString(),
  body('branch', 'please_enter_branch').isUUID(),
  body('users', 'please_enter_users').optional().isArray(),
  body('users.*', 'please_enter_user_ids').optional().isUUID(),
  body('message', 'please_enter_message').notEmpty().isString(),
]

export const editNotificationV = () => [
  body('title', 'please_enter_title').optional().isString(),
  body('users', 'please_enter_users').optional().isArray(),
  body('users.*', 'please_enter_user_ids').optional().isUUID(),
  body('message', 'please_enter_message').optional().isString(),
  body('all', 'please_enter_all').optional().isBoolean(),
]

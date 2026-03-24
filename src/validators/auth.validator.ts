import {body} from 'express-validator'

export const loginV = () => [
  body('phoneNumber', 'please_enter_phone_number').isNumeric().notEmpty(),
  body('password', 'please_enter_password').notEmpty().isLength({min: 6}),
]

export const signupCeoV = () => [
  body('fullName', 'please_enter_full_name').notEmpty().isString(),
  body('phoneNumber', 'please_enter_phone_number').isNumeric().notEmpty(),
  body('password', 'please_enter_password').notEmpty().isLength({min: 6}),
  body('regKey', 'please_enter_reg_key').notEmpty().isString(),
]

export const editMeV = () => [
  body('fullName', 'please_enter_full_name').optional().isString(),
  body('avatar', 'please_enter_avatar').optional().isURL({require_tld: false, require_host: true}),
  body('oldPassword', 'please_enter_old_password').optional().isString(),
  body('newPassword', 'please_enter_new_password').optional().isString().isLength({min: 6}),
]

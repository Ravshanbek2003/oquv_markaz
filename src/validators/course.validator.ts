import {body} from 'express-validator'

export const addCourseV = () => [
  body('branch', 'please_enter_branch').notEmpty().isUUID(),
  body('title', 'please_enter_title').notEmpty().isString(),
  body('image', 'please_enter_image').optional().isURL({require_tld: false, require_host: true}),
  body('description', 'please_enter_description').optional().isString(),
  body('price', 'please_enter_price').notEmpty().isNumeric(),
  body('duration', 'please_enter_duration').notEmpty().isNumeric(),
  body('lessonDuration', 'please_enter_lessonDuration').notEmpty().isNumeric(),
]

export const editCourseV = () => [
  body('title', 'please_enter_title').optional().isString(),
  body('image', 'please_enter_image').optional().isURL({require_tld: false, require_host: true}),
  body('description', 'please_enter_description').optional().isString(),
  body('price', 'please_enter_price').optional().isNumeric(),
  body('duration', 'please_enter_duration').optional().isNumeric(),
  body('lessonDuration', 'please_enter_lessonDuration').optional().isNumeric(),
]

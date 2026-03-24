import {body} from 'express-validator'

export const editSettingsV = () => [
  body('name', 'please_enter_name').optional().isString(),
  body('logo', 'please_enter_logo').optional().isString(),
  body('about', 'please_enter_about').optional().isString(),
  body('media', 'please_enter_media').optional().isArray(),
  body('media.*', 'please_enter_media').optional().isURL({require_tld: false, require_host: true}),
  body('socials', 'please_enter_socials').optional().isArray(),
  body('socials.*._id', 'please_enter_socials').optional().isString(),
  body('socials.*.url', 'please_enter_socials').optional().isURL(),
]

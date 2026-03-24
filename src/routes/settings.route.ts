import {Router} from 'express'

import {dashboard, getCompany, updateSettings} from '../controllers/settings.controller'
import {auth} from '../middlewares/auth.middleware'
import {Ceo} from '../middlewares/role.middleware'
import {branchV, validate} from '../validators'
import {editSettingsV} from '../validators/settings.validator'

export const SettingsRouter = Router()

/**
 * @openapi
 * /settings:
 *   put:
 *     tags:
 *       - Settings
 *     description: "PERMISSION: CEO"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Demo"
 *               logo:
 *                 type: string
 *                 example: "https://img.logoipsum.com/233.svg"
 *               about:
 *                 type: string
 *                 example: |-
 *                   This domain is for use in illustrative examples in documents.
 *                   You may use this domain in literature without prior coordination or asking for permission.
 *               color:
 *                 type: string
 *                 example: "#995599"
 *               media:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - https://picsum.photos/200/300
 *                   - https://picsum.photos/200/500
 *               socials:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: telegram
 *                     url:
 *                       type: string
 *                       example: https://t.me/democompany
 *     responses: {}
 */
SettingsRouter.put('/', auth(), Ceo(), editSettingsV(), validate, updateSettings)

/**
 * @openapi
 * /settings:
 *   get:
 *     tags:
 *       - Settings
 *     responses: {}
 */
SettingsRouter.get('/', getCompany)

/**
 * @openapi
 * /settings/dashboard:
 *   get:
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *         required: true
 *     responses: {}
 */
SettingsRouter.get('/dashboard', auth(), branchV(), validate, dashboard)

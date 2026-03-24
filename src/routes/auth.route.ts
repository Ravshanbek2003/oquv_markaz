import {Router} from 'express'

import {editMe, getMe, login, signupCeo} from '../controllers/auth.controller'
import {auth} from '../middlewares/auth.middleware'
import {validate} from '../validators'
import {editMeV, loginV, signupCeoV} from '../validators/auth.validator'

export const AuthRouter = Router()

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "998901234567"
 *               password:
 *                 type: string
 *                 example: "12345678"
 *             required:
 *               - phoneNumber
 *               - password
 *     responses: {}
 */
AuthRouter.post('/login', loginV(), validate, login)

/**
 * @openapi
 * /auth/signup-ceo:
 *   post:
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "CEO Demo"
 *               phoneNumber:
 *                 type: string
 *                 example: "998901234567"
 *               password:
 *                 type: string
 *                 example: "12345678"
 *               regKey:
 *                 type: string
 *             required:
 *               - fullName
 *               - phoneNumber
 *               - password
 *               - regKey
 *     responses: {}
 */
AuthRouter.post('/signup-ceo', signupCeoV(), validate, signupCeo)

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags:
 *       - Auth
 *     description: "PERMISSION: ALL ROLE"
 *     security:
 *       - BearerAuth: []
 *     responses: {}
 */
AuthRouter.get('/me', auth(), getMe)

/**
 * @openapi
 * /auth/edit:
 *   put:
 *     tags:
 *       - Auth
 *     description: "PERMISSION: ALL ROLE"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "CEO Demo"
 *               avatar:
 *                 type: string
 *                 example: "3e239u-e3u823-3239e2-210e319.jpg"
 *               oldPassword:
 *                 type: string
 *                 example: "12345678"
 *               newPassword:
 *                 type: string
 *                 example: "Aa12345!"
 *     responses: {}
 */
AuthRouter.put('/edit', auth(), editMeV(), validate, editMe)

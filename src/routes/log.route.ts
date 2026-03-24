import {query} from 'express-validator'

import {Router} from 'express'

import {getLogs} from '../controllers/log.controller'
import {auth} from '../middlewares/auth.middleware'
import {byIdV, validate} from '../validators'

const validators = () =>
  byIdV('query').concat(
    query('page', 'please_enter_page').optional().isNumeric(),
    query('perPage', 'please_enter_per_page').optional().isNumeric(),
  )

export const LogRouter = Router()

/**
 * @openapi
 * /logs/group:
 *   get:
 *     tags: [Logs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *         description: Group ID
 *       - in: query
 *         name: page
 *         example: 1
 *       - in: query
 *         name: perPage
 *         example: 20
 *     responses: {}
 */
LogRouter.get('/group', auth(), validators(), validate, getLogs)

/**
 * @openapi
 * /logs/student:
 *   get:
 *     tags: [Logs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         example: 02086481-e1ee-4b4b-a2f4-a223ca59c664
 *         description: Student ID
 *       - in: query
 *         name: page
 *         example: 1
 *       - in: query
 *         name: perPage
 *         example: 20
 *     responses: {}
 */
LogRouter.get('/student', auth(), validators(), validate, getLogs)

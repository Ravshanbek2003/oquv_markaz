import {Router} from 'express'

import {cancelLesson, getLessons, moveLesson, restoreLesson} from '../controllers/lesson.controller'
import {auth} from '../middlewares/auth.middleware'
import {Teacher} from '../middlewares/role.middleware'
import {byIdV, validate} from '../validators'
import {cancelRestoreV, moveLessonV} from '../validators/lesson.validator'

export const LessonRouter = Router()

/**
 * @openapi
 * /lesson/{id}:
 *   get:
 *     tags: [Lesson]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *         description: Group ID
 *     responses: {}
 */
LessonRouter.get('/:id', auth(), Teacher(), byIdV(), validate, getLessons)

/**
 * @openapi
 * /lesson/move:
 *   post:
 *     tags: [Lesson]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               group:
 *                 type: string
 *                 example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *               date:
 *                 type: string
 *                 example: 2024-12-06
 *               newDate:
 *                 type: string
 *                 example: 2024-12-07
 *     responses: {}
 */
LessonRouter.post('/move', auth(), Teacher(), moveLessonV(), validate, moveLesson)

/**
 * @openapi
 * /lesson/reset:
 *   put:
 *     tags: [Lesson]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               group:
 *                 type: string
 *                 example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *               date:
 *                 type: string
 *                 example: 2024-12-06
 *     responses: {}
 */
LessonRouter.put('/reset', auth(), Teacher(), cancelRestoreV(), validate, restoreLesson)

/**
 * @openapi
 * /lesson/cancel:
 *   delete:
 *     tags: [Lesson]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               group:
 *                 type: string
 *                 example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *               date:
 *                 type: string
 *                 example: 2024-12-06
 *     responses: {}
 */
LessonRouter.delete('/cancel', auth(), Teacher(), cancelRestoreV(), validate, cancelLesson)

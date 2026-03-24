import {Router} from 'express'

import {Permission} from '../constants'
import {
  addNotification,
  deleteNotification,
  editNotification,
  getNotification,
  getNotifications,
} from '../controllers/notification.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addNotificationV, editNotificationV, getNotificationsV} from '../validators/notification.validator'

export const NotificationRouter = Router()

/**
 * @openapi
 * /notification/add:
 *   post:
 *     tags:
 *       - Notification
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO, (NOTIFICATION) ADMIN"
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Test Notification
 *               branch:
 *                 type: string
 *                 example: "b697578b-19d4-46b4-8171-c90a02c366c8"
 *               users:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - 9405bcce-c67c-46e3-a8fe-f887e471b88f
 *                   - d577f371-e023-44eb-935f-f4f22c56956b
 *               message:
 *                 type: string
 *                 example: "Lorem ipsum dolor sit amet."
 *     responses: {}
 */
NotificationRouter.post(
  '/add',
  auth(),
  addNotificationV(),
  validate,
  useBranch('body'),
  Admin(Permission.NOTIFICATION),
  addNotification,
)

/**
 * @openapi
 * /notification/all:
 *   get:
 *     tags:
 *       - Notification
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [new, all]
 *         description: "default: new"
 *       - in: query
 *         name: branch
 *         required: true
 *         description: Branch ID
 *     responses: {}
 */
NotificationRouter.get('/all', auth(), branchV(), getNotificationsV(), validate, useBranch(), getNotifications)

/**
 * @openapi
 * /notification/{id}:
 *   get:
 *     tags:
 *       - Notification
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Notification ID
 *     responses: {}
 */
NotificationRouter.get('/:id', auth(), byIdV(), validate, getNotification)

/**
 * @openapi
 * /notification/{id}:
 *   put:
 *     tags:
 *       - Notification
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO, (NOTIFICATION) ADMIN"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Notification ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Test Notification
 *               users:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - 9405bcce-c67c-46e3-a8fe-f887e471b88f
 *                   - d577f371-e023-44eb-935f-f4f22c56956b
 *               message:
 *                 type: string
 *                 example: "Lorem ipsum dolor sit amet."
 *     responses: {}
 */
NotificationRouter.put('/:id', auth(), Admin(Permission.NOTIFICATION), editNotificationV(), validate, editNotification)

/**
 * @openapi
 * /notification/{id}:
 *   delete:
 *     tags:
 *       - Notification
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO, (NOTIFICATION) ADMIN"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Notification ID
 *     responses: {}
 */
NotificationRouter.delete('/:id', auth(), Admin(Permission.NOTIFICATION), byIdV(), validate, deleteNotification)

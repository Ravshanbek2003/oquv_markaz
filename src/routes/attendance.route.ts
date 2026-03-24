import {Router} from 'express'

import {allAttendance, setAttendance, unsetAttendance} from '../controllers/attendance.controller'
import {auth} from '../middlewares/auth.middleware'
import {Teacher} from '../middlewares/role.middleware'
import {byIdV, validate} from '../validators'
import {getAttendanceV, setAttendanceV} from '../validators/attendance.validator'

export const AttendanceRouter = Router()

/**
 * @openapi
 * /attendance/all:
 *   get:
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: group
 *         example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *         description: Group ID
 *       - in: query
 *         name: year
 *         example: 2024
 *         description: "default: Current year"
 *       - in: query
 *         name: month
 *         example: 12
 *         description: "default: Current month"
 *     responses: {}
 */
AttendanceRouter.get('/all', auth(), Teacher(), getAttendanceV(), validate, allAttendance)

/**
 * @openapi
 * /attendance/set:
 *   post:
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               student:
 *                 type: string
 *                 example: 4f2f365c-7188-47d5-bad6-ae627552b1b3
 *               group:
 *                 type: string
 *                 example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *               date:
 *                 type: string
 *                 example: 2024-12-09
 *               status:
 *                 type: string
 *                 example: "PRESENT | ABSENT | REASON"
 *     responses: {}
 */
AttendanceRouter.post('/set', auth(), Teacher(), setAttendanceV(), validate, setAttendance)

/**
 * @openapi
 * /attendance/{id}:
 *   delete:
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *         description: Attendance ID
 *     responses: {}
 */
AttendanceRouter.delete('/:id', auth(), Teacher(), byIdV(), validate, unsetAttendance)

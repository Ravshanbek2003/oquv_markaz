import {Router} from 'express'

import {Permission} from '../constants'
import {addStaff, deleteStaff, editStaff, getStaff, getStaffById} from '../controllers/staff.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin, Ceo} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addStaffV, editStaffV} from '../validators/staff.validator'

export const StaffRouter = Router()

/**
 * @openapi
 * /staff/add:
 *   post:
 *     tags:
 *       - Staff
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "John Doe"
 *               phoneNumber:
 *                 type: string
 *                 example: "1234567890"
 *               role:
 *                 type: string
 *                 enum: ["TEACHER", "ADMIN"]
 *                 example: "TEACHER"
 *               branches:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - "12345678-1234-1234-1234-123456789012"
 *                   - "12f3r6e38-1234-1234-1234-13r65g9012"
 *               password:
 *                 type: string
 *                 example: "password123"
 *               telegram:
 *                 type: string
 *                 example: "telegram_username"
 *               avatar:
 *                 type: string
 *                 example: "https://picsum.photos/200/300.jpg"
 *               percent:
 *                 type: number
 *                 example: 60
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: ["ATTENDANCE", "STUDENTS", "STAFF", "BRANCHES", "NOTIFICATIONS", "SETTINGS"]
 *                 example:
 *                   - "ATTENDANCE"
 *                   - "STUDENTS"
 *     responses: {}
 */
StaffRouter.post('/add', auth(), Admin(Permission.TEACHERS), addStaffV(), validate, addStaff)

/**
 * @openapi
 * /staff/all:
 *   get:
 *     tags:
 *       - Staff
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         required: true
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *         description: Branch ID
 *       - in: query
 *         name: role
 *         schema:
 *           enum: [ADMIN, TEACHER]
 *       - in: query
 *         name: search
 *       - in: query
 *         name: status
 *         schema:
 *           enum: [0, 1]
 *     responses: {}
 */
StaffRouter.get('/all', auth(), useBranch(), branchV(), validate, getStaff)

/**
 * @openapi
 * /staff/{id}:
 *   get:
 *     tags:
 *       - Staff
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *     responses: {}
 */
StaffRouter.get('/:id', auth(), byIdV(), validate, getStaffById)

/**
 * @openapi
 * /staff/{id}:
 *   put:
 *     tags:
 *       - Staff
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "John Doe"
 *               phoneNumber:
 *                 type: string
 *                 example: "1234567890"
 *               role:
 *                 type: string
 *                 enum: ["TEACHER", "ADMIN"]
 *                 example: "TEACHER"
 *               status:
 *                 type: number
 *                 enum: [0, 1]
 *                 example: 0
 *               branches:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - "12345678-1234-1234-1234-123456789012"
 *                   - "12f3r6e38-1234-1234-1234-13r65g9012"
 *               password:
 *                 type: string
 *                 example: "password123"
 *               telegram:
 *                 type: string
 *                 example: "telegram_username"
 *               avatar:
 *                 type: string
 *                 example: "https://picsum.photos/200/300.jpg"
 *               percent:
 *                 type: number
 *                 example: 60
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: ["ATTENDANCE", "STUDENTS", "STAFF", "BRANCHES", "NOTIFICATIONS", "SETTINGS"]
 *                 example:
 *                   - "ATTENDANCE"
 *                   - "STUDENTS"
 *     responses: {}
 */
StaffRouter.put('/:id', auth(), editStaffV(), validate, editStaff)

/**
 * @openapi
 * /staff/{id}:
 *   delete:
 *     tags:
 *       - Staff
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *     responses: {}
 */
StaffRouter.delete('/:id', auth(), Ceo(), byIdV(), deleteStaff)

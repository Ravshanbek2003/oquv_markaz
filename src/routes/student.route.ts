import {Router} from 'express'

import {Permission} from '../constants'
import {
  addStudent,
  deleteStudent,
  editStudent,
  getStudent,
  getStudents,
  setGroup,
} from '../controllers/student.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin, Teacher} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addStudentV, editStudentV, getStudentsV, setGroupV} from '../validators/student.validator'

export const StudentRouter = Router()

/**
 * @openapi
 * /student/add:
 *   post:
 *     tags: [Student]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               branch:
 *                 type: string
 *                 required: true
 *                 example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *               fullName:
 *                 type: string
 *                 required: true
 *                 example: Scott Adkins
 *               phoneNumber:
 *                 type: string
 *                 required: true
 *                 example: "998998887766"
 *               parentPhone:
 *                 type: string
 *                 required: true
 *                 example: "998778887766"
 *               birthday:
 *                 type: string
 *                 example: 2004-12-05
 *               gender:
 *                 type: string
 *                 example: male
 *               group:
 *                 type: string
 *                 example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *               startDate:
 *                 type: string
 *                 example: 2024-12-05
 *     responses: {}
 */
StudentRouter.post(
  '/add',
  auth(),
  branchV('body'),
  addStudentV(),
  validate,
  useBranch('body'),
  Admin(Permission.STUDENTS),
  addStudent,
)

/**
 * @openapi
 * /student/all:
 *   get:
 *     tags: [Student]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         required: true
 *         description: Branch ID
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *       - in: query
 *         name: status
 *         example: "0,1"
 *       - in: query
 *         name: study
 *         description: "1 => ACTIVE, 2 => FROZEN, 3 => LEFT"
 *         example: "1,2,3"
 *       - in: query
 *         name: search
 *       - in: query
 *         name: teacher
 *         example: ee560eef-b2a5-4b34-be78-d175d087b8cd,91402f50-70fb-42f0-b79f-899549d16fe0
 *       - in: query
 *         name: course
 *         example: 858ab3ab-1317-4cec-964f-e5bf800d740e,995a1c9e-77fd-4418-bba2-7c097b22b7af
 *       - in: query
 *         name: group
 *         example: 624a1aa8-5504-4377-8df2-85292f9640f9,76fefc48-6bb6-4ebf-9548-12d73e67de7f
 *       - in: query
 *         name: page
 *         example: 1
 *       - in: query
 *         name: perPage
 *         example: 20
 *     responses: {}
 */
StudentRouter.get('/all', auth(), branchV(), getStudentsV(), validate, useBranch(), Teacher(), getStudents)

/**
 * @openapi
 * /student/{id}:
 *   get:
 *     tags: [Student]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Student ID
 *         required: true
 *     responses: {}
 */
StudentRouter.get('/:id', auth(), byIdV(), validate, getStudent)

/**
 * @openapi
 * /student/{id}:
 *   put:
 *     tags: [Student]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Student ID
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Scott Adkins
 *               phoneNumber:
 *                 type: string
 *                 example: "998998887766"
 *               parentPhone:
 *                 type: string
 *                 example: "998778887766"
 *               birthday:
 *                 type: string
 *                 example: 2004-12-05
 *               gender:
 *                 type: string
 *                 example: male
 *               status:
 *                 type: number
 *                 example: 0
 *     responses: {}
 */
StudentRouter.put('/:id', auth(), byIdV(), editStudentV(), validate, editStudent)

/**
 * @openapi
 * /student/{id}:
 *   patch:
 *     tags: [Student]
 *     security:
 *       - BearerAuth: []
 *     description: "Add to Group, Set status in Group, action: add | set"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Student ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 example: "add | set"
 *               group:
 *                 type: string
 *                 example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *               startDate:
 *                 type: string
 *                 example: 2024-12-06
 *               status:
 *                 type: string
 *                 example: FROZEN
 *     responses: {}
 */
StudentRouter.patch('/:id', auth(), byIdV(), setGroupV(), validate, setGroup)

/**
 * @openapi
 * /student/{id}:
 *   delete:
 *     tags: [Student]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Student ID
 *         required: true
 *     responses: {}
 */
StudentRouter.delete('/:id', auth(), byIdV(), validate, deleteStudent)

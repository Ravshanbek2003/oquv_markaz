import {Router} from 'express'

import {Permission} from '../constants'
import {addGroup, addStudents, deleteGroup, editGroup, getGroup, getGroups} from '../controllers/group.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addGroupV, addStudentsV, editGroupV, getGroupsV} from '../validators/group.validator'

export const GroupRouter = Router()

/**
 * @openapi
 * /group/add:
 *   post:
 *     tags: [Group]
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
 *                 example: Ocean
 *               branch:
 *                 type: string
 *                 example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *               course:
 *                 type: string
 *                 example: 858ab3ab-1317-4cec-964f-e5bf800d740e
 *               teacher:
 *                 type: string
 *                 example: d821b4f5-fb6f-4fa6-9d0b-47cb610a7dc8
 *               room:
 *                 type: string
 *                 example: dd091d55-085b-4cd6-9383-ece3e0a2f038
 *               days:
 *                 type: array
 *                 items:
 *                   type: number
 *                 example: [0, 3, 6]
 *               startTime:
 *                 type: number
 *                 example: 480
 *               startDate:
 *                 type: string
 *                 example: 2024-11-30
 *               endDate:
 *                 type: string
 *                 example: 2025-02-28
 *     responses: {}
 */
GroupRouter.post(
  '/add',
  auth(),
  branchV('body'),
  addGroupV(),
  validate,
  useBranch('body'),
  Admin(Permission.GROUPS),
  addGroup,
)

/**
 * @openapi
 * /group/all:
 *   get:
 *     tags: [Group]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *         required: true
 *       - in: query
 *         name: status
 *         example: "0,1"
 *       - in: query
 *         name: course
 *         example: 858ab3ab-1317-4cec-964f-e5bf800d740e,995a1c9e-77fd-4418-bba2-7c097b22b7af
 *       - in: query
 *         name: room
 *         example: dd091d55-085b-4cd6-9383-ece3e0a2f038,638ac19b-a797-4dff-910e-8f83c79a0ec1
 *       - in: query
 *         name: teacher
 *         example: d821b4f5-fb6f-4fa6-9d0b-47cb610a7dc8,ee560eef-b2a5-4b34-be78-d175d087b8cd
 *     responses: {}
 */
GroupRouter.get('/all', auth(), branchV(), getGroupsV(), validate, useBranch(), getGroups)

/**
 * @openapi
 * /group/{id}:
 *   get:
 *     tags: [Group]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses: {}
 */
GroupRouter.get('/:id', auth(), byIdV(), validate, getGroup)

/**
 * @openapi
 * /group/{id}:
 *   put:
 *     tags: [Group]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ocean
 *               course:
 *                 type: string
 *                 example: 858ab3ab-1317-4cec-964f-e5bf800d740e
 *               teacher:
 *                 type: string
 *                 example: d821b4f5-fb6f-4fa6-9d0b-47cb610a7dc8
 *               room:
 *                 type: string
 *                 example: dd091d55-085b-4cd6-9383-ece3e0a2f038
 *               days:
 *                 type: array
 *                 items:
 *                   type: number
 *                 example: [0, 3, 6]
 *               startTime:
 *                 type: number
 *                 example: 480
 *               startDate:
 *                 type: string
 *                 example: 2024-11-30
 *               endDate:
 *                 type: string
 *                 example: 2025-02-28
 *     responses: {}
 */
GroupRouter.put('/:id', auth(), byIdV(), editGroupV(), validate, editGroup)

/**
 * @openapi
 *   /group/{id}:
 *     patch:
 *       tags: [Group]
 *       security:
 *         - BearerAuth: []
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *       requestBody:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 students:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: [4f2f365c-7188-47d5-bad6-ae627552b1b3, 7a416773-d053-47d8-8e88-a3be9cd87f93]
 *                 startDate:
 *                   type: string
 *                   example: 2024-12-01
 *       responses: {}
 */
GroupRouter.patch('/:id', auth(), byIdV(), addStudentsV(), validate, addStudents)

/**
 * @openapi
 * /group/{id}:
 *   delete:
 *     tags: [Group]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses: {}
 */
GroupRouter.delete('/:id', auth(), byIdV(), validate, deleteGroup)

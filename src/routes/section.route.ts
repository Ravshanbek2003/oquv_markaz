import {Router} from 'express'

import {Permission} from '../constants'
import {
  addSection,
  deleteSection,
  editSection,
  getSection,
  getSections,
  sectionToGroup,
} from '../controllers/section.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addGroupV} from '../validators/group.validator'
import {addRoomV, editRoomV} from '../validators/room.validator'

export const SectionRouter = Router()

/**
 * @openapi
 * /section/add:
 *   post:
 *     tags:
 *       - Section
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Section #1"
 *               branch:
 *                 type: string
 *                 example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *     responses: {}
 */
SectionRouter.post('/add', auth(), addRoomV(), validate, useBranch('body'), Admin(Permission.LEADS), addSection)

/**
 * @openapi
 * /section/all:
 *   get:
 *     tags:
 *       - Section
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         required: true
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *         description: Branch ID
 *     responses: {}
 */
SectionRouter.get('/all', auth(), branchV(), validate, useBranch(), Admin(Permission.LEADS), getSections)

/**
 * @openapi
 * /section/{id}:
 *   get:
 *     tags:
 *       - Section
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Section ID
 *     responses: {}
 */
SectionRouter.get('/:id', auth(), byIdV(), validate, getSection)

/**
 * @openapi
 * /section/{id}:
 *   put:
 *     tags:
 *       - Section
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Section ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Section #2"
 *     responses: {}
 */
SectionRouter.put('/:id', auth(), editRoomV(), validate, editSection)

/**
 * @openapi
 * /section/{id}:
 *   patch:
 *     tags:
 *       - Section
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Section ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Elementary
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
SectionRouter.patch('/:id', auth(), byIdV(), addGroupV(), validate, sectionToGroup)

/**
 * @openapi
 * /section/{id}:
 *   delete:
 *     tags:
 *       - Section
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Section ID
 *     responses: {}
 */
SectionRouter.delete('/:id', auth(), byIdV(), validate, deleteSection)

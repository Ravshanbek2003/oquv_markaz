import {Router} from 'express'

import {addRoom, deleteRoom, editRoom, getRoom, getRooms} from '../controllers/room.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Ceo} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addRoomV, editRoomV} from '../validators/room.validator'

export const RoomRouter = Router()

/**
 * @openapi
 * /room/add:
 *   post:
 *     tags:
 *       - Room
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
 *                 example: "Room #1"
 *               branch:
 *                 type: string
 *                 example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *     responses: {}
 */
RoomRouter.post('/add', auth(), Ceo(), addRoomV(), validate, useBranch('body'), addRoom)

/**
 * @openapi
 * /room/all:
 *   get:
 *     tags:
 *       - Room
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
RoomRouter.get('/all', auth(), branchV(), validate, useBranch(), getRooms)

/**
 * @openapi
 * /room/{id}:
 *   get:
 *     tags:
 *       - Room
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Room ID
 *     responses: {}
 */
RoomRouter.get('/:id', auth(), byIdV(), validate, getRoom)

/**
 * @openapi
 * /room/{id}:
 *   put:
 *     tags:
 *       - Room
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Room ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Room #2"
 *     responses: {}
 */
RoomRouter.put('/:id', auth(), Ceo(), editRoomV(), validate, editRoom)

/**
 * @openapi
 * /room/{id}:
 *   delete:
 *     tags:
 *       - Room
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Room ID
 *     responses: {}
 */
RoomRouter.delete('/:id', auth(), Ceo(), byIdV(), validate, deleteRoom)

import {Router} from 'express'

import {addSource, deleteSource, editSource, getSource, getSources} from '../controllers/source.controller'
import {auth} from '../middlewares/auth.middleware'
import {Ceo} from '../middlewares/role.middleware'
import {byIdV, validate} from '../validators'
import {editRoomV} from '../validators/room.validator'
import {addSnippetV} from '../validators/snippet.validator'

export const SourceRouter = Router()

/**
 * @openapi
 * /source/add:
 *   post:
 *     tags:
 *       - Source
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: ADMIN"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Source #1"
 *     responses: {}
 */
SourceRouter.post('/add', auth(), addSnippetV(), validate, addSource)

/**
 * @openapi
 * /source/all:
 *   get:
 *     tags:
 *       - Source
 *     security:
 *       - BearerAuth: []
 *     responses: {}
 */
SourceRouter.get('/all', auth(), getSources)

/**
 * @openapi
 * /source/{id}:
 *   get:
 *     tags:
 *       - Source
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Source ID
 *     responses: {}
 */
SourceRouter.get('/:id', auth(), byIdV(), validate, getSource)

/**
 * @openapi
 * /source/{id}:
 *   put:
 *     tags:
 *       - Source
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: ADMIN"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Source ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Source #2"
 *     responses: {}
 */
SourceRouter.put('/:id', auth(), editRoomV(), validate, editSource)

/**
 * @openapi
 * /source/{id}:
 *   delete:
 *     tags:
 *       - Source
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: ADMIN"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Source ID
 *     responses: {}
 */
SourceRouter.delete('/:id', auth(), Ceo(), byIdV(), validate, deleteSource)

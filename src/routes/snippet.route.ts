import {Router} from 'express'

import {addSnippet, deleteSnippet, editSnippet, getSnippet, getSnippets} from '../controllers/snippet.controller'
import {auth} from '../middlewares/auth.middleware'
import {Ceo} from '../middlewares/role.middleware'
import {byIdV, validate} from '../validators'
import {editRoomV} from '../validators/room.validator'
import {addSnippetV} from '../validators/snippet.validator'

export const SnippetRouter = Router()

/**
 * @openapi
 * /snippet/add:
 *   post:
 *     tags:
 *       - Snippet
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
 *                 example: "Snippet #1"
 *     responses: {}
 */
SnippetRouter.post('/add', auth(), Ceo(), addSnippetV(), validate, addSnippet)

/**
 * @openapi
 * /snippet/all:
 *   get:
 *     tags:
 *       - Snippet
 *     security:
 *       - BearerAuth: []
 *     responses: {}
 */
SnippetRouter.get('/all', auth(), getSnippets)

/**
 * @openapi
 * /snippet/{id}:
 *   get:
 *     tags:
 *       - Snippet
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Snippet ID
 *     responses: {}
 */
SnippetRouter.get('/:id', auth(), byIdV(), validate, getSnippet)

/**
 * @openapi
 * /snippet/{id}:
 *   put:
 *     tags:
 *       - Snippet
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Snippet ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Snippet #2"
 *     responses: {}
 */
SnippetRouter.put('/:id', auth(), Ceo(), editRoomV(), validate, editSnippet)

/**
 * @openapi
 * /snippet/{id}:
 *   delete:
 *     tags:
 *       - Snippet
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Snippet ID
 *     responses: {}
 */
SnippetRouter.delete('/:id', auth(), Ceo(), byIdV(), validate, deleteSnippet)

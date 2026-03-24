import {Router} from 'express'

import {addComment, deleteComment, editComment, getComment, getComments} from '../controllers/comment.controller'
import {auth} from '../middlewares/auth.middleware'
import {Teacher} from '../middlewares/role.middleware'
import {byIdV, validate} from '../validators'
import {addCommentV, allCommentsV, editCommentV} from '../validators/comment.validator'

export const CommentRouter = Router()

/**
 * @openapi
 * /comment/add:
 *   post:
 *     tags:
 *       - Comment
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: "Comment #1"
 *               student:
 *                 type: string
 *                 example: 04068816-0c86-422b-a9be-f38905a83ae5
 *     responses: {}
 */
CommentRouter.post('/add', auth(), Teacher(), addCommentV(), validate, addComment)

/**
 * @openapi
 * /comment/all:
 *   get:
 *     tags:
 *       - Comment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: student
 *         required: true
 *         example: 04068816-0c86-422b-a9be-f38905a83ae5
 *         description: Student ID
 *     responses: {}
 */
CommentRouter.get('/all', auth(), Teacher(), allCommentsV(), validate, getComments)

/**
 * @openapi
 * /comment/{id}:
 *   get:
 *     tags:
 *       - Comment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Comment ID
 *     responses: {}
 */
CommentRouter.get('/:id', auth(), Teacher(), byIdV(), validate, getComment)

/**
 * @openapi
 * /comment/{id}:
 *   put:
 *     tags:
 *       - Comment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Comment ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: "Comment #2"
 *     responses: {}
 */
CommentRouter.put('/:id', auth(), Teacher(), editCommentV(), validate, editComment)

/**
 * @openapi
 * /comment/{id}:
 *   delete:
 *     tags:
 *       - Comment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Comment ID
 *     responses: {}
 */
CommentRouter.delete('/:id', auth(), Teacher(), byIdV(), validate, deleteComment)

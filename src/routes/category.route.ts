import {Router} from 'express'

import {addCategory, deleteCategory, editCategory, getCategories, getCategory} from '../controllers/category.controller'
import {auth} from '../middlewares/auth.middleware'
import {byIdV, validate} from '../validators'
import {editRoomV} from '../validators/room.validator'
import {addSnippetV} from '../validators/snippet.validator'

export const CategoryRouter = Router()

/**
 * @openapi
 * /category/add:
 *   post:
 *     tags:
 *       - Category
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
 *                 example: "Category #1"
 *     responses: {}
 */
CategoryRouter.post('/add', auth(), addSnippetV(), validate, addCategory)

/**
 * @openapi
 * /category/all:
 *   get:
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     responses: {}
 */
CategoryRouter.get('/all', auth(), getCategories)

/**
 * @openapi
 * /category/{id}:
 *   get:
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Category ID
 *     responses: {}
 */
CategoryRouter.get('/:id', auth(), byIdV(), validate, getCategory)

/**
 * @openapi
 * /category/{id}:
 *   put:
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Category ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Category #2"
 *     responses: {}
 */
CategoryRouter.put('/:id', auth(), editRoomV(), validate, editCategory)

/**
 * @openapi
 * /category/{id}:
 *   delete:
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Category ID
 *     responses: {}
 */
CategoryRouter.delete('/:id', auth(), byIdV(), validate, deleteCategory)

import {Router} from 'express'

import {addBranch, deleteBranch, editBranch, getBranch, getBranches} from '../controllers/branch.controller'
import {auth} from '../middlewares/auth.middleware'
import {Ceo} from '../middlewares/role.middleware'
import {byIdV, validate} from '../validators'
import {addBranchV, editBranchV} from '../validators/branch.validator'

export const BranchRouter = Router()

/**
 * @openapi
 * /branch/add:
 *   post:
 *     tags:
 *       - Branch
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
 *                 example: "Demo"
 *     responses: {}
 */
BranchRouter.post('/add', auth(), Ceo(), addBranchV(), validate, addBranch)

/**
 * @openapi
 * /branch/all:
 *   get:
 *     tags:
 *       - Branch
 *     security:
 *       - BearerAuth: []
 *     responses: {}
 */
BranchRouter.get('/all', auth(), getBranches)

/**
 * @openapi
 * /branch/{id}:
 *   get:
 *     tags:
 *       - Branch
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Branch ID
 *     responses: {}
 */
BranchRouter.get('/:id', auth(), byIdV(), validate, getBranch)

/**
 * @openapi
 * /branch/{id}:
 *   put:
 *     tags:
 *       - Branch
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Branch ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Demo"
 *               status:
 *                 type: number
 *                 example: 0
 *     responses: {}
 */
BranchRouter.put('/:id', auth(), Ceo(), editBranchV(), validate, editBranch)

/**
 * @openapi
 * /branch/{id}:
 *   delete:
 *     tags:
 *       - Branch
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Branch ID
 *     responses: {}
 */
BranchRouter.delete('/:id', auth(), Ceo(), byIdV(), validate, deleteBranch)

import {Router} from 'express'

import {Permission} from '../constants'
import {addLead, deleteLead, editLead, getLead, getLeads, leadToGroup} from '../controllers/lead.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addLeadV, editLeadV, getLeadsV, leadToGroupV} from '../validators/lead.validator'

export const LeadRouter = Router()

/**
 * @openapi
 * /lead/all:
 *   get:
 *     tags: [Lead]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         required: true
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *       - in: query
 *         name: section
 *         example: 9fda3793-abcd-410b-8c40-e25729e8642d,230ff69d-5b92-4168-bf7c-06741e98b6d3
 *       - in: query
 *         name: source
 *         example: b2ce9ab4-2106-446f-8831-8b653b6d9e33,fe164b8c-42e9-4533-b563-3afa852ace9c
 *       - in: query
 *         name: status
 *         example: 0,1
 *       - in: query
 *         name: search
 *       - in: query
 *         name: page
 *         example: 1
 *       - in: query
 *         name: perPage
 *         example: 20
 *     responses: {}
 */
LeadRouter.get('/all', auth(), branchV(), getLeadsV(), validate, useBranch(), Admin(Permission.LEADS), getLeads)

/**
 * @openapi
 * /lead/add:
 *   post:
 *     tags: [Lead]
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
 *                 example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *               section:
 *                 type: string
 *                 example: 230ff69d-5b92-4168-bf7c-06741e98b6d3
 *               source:
 *                 type: string
 *                 example: b2ce9ab4-2106-446f-8831-8b653b6d9e33
 *               fullName:
 *                 type: string
 *                 example: James Bond
 *               phoneNumber:
 *                 type: string
 *                 example: 998995553322
 *     responses: {}
 */
LeadRouter.post(
  '/add',
  auth(),
  branchV('body'),
  addLeadV(),
  validate,
  useBranch('body'),
  Admin(Permission.LEADS),
  addLead,
)

/**
 * @openapi
 * /lead/{id}:
 *   get:
 *     tags: [Lead]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Lead ID
 *     responses: {}
 */
LeadRouter.get('/:id', auth(), byIdV(), validate, getLead)

/**
 * @openapi
 * /lead/{id}:
 *   put:
 *     tags: [Lead]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Lead ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               section:
 *                 type: string
 *                 example: 230ff69d-5b92-4168-bf7c-06741e98b6d3
 *               source:
 *                 type: string
 *                 example: b2ce9ab4-2106-446f-8831-8b653b6d9e33
 *               fullName:
 *                 type: string
 *                 example: James Bond
 *               phoneNumber:
 *                 type: string
 *                 example: 998995553322
 *               status:
 *                 type: number
 *                 example: 0
 *     responses: {}
 */
LeadRouter.put('/:id', auth(), byIdV(), editLeadV(), validate, editLead)

/**
 * @openapi
 * /lead/{id}:
 *   patch:
 *     tags: [Lead]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Lead ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               group:
 *                 type: string
 *                 example: b2ce9ab4-2106-446f-8831-8b653b6d9e33
 *               startDate:
 *                 type: string
 *                 example: 2024-12-20
 *     responses: {}
 */
LeadRouter.patch('/:id', auth(), byIdV(), leadToGroupV(), validate, leadToGroup)

/**
 * @openapi
 * /lead/{id}:
 *   delete:
 *     tags: [Lead]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Lead ID
 *     responses: {}
 */
LeadRouter.delete('/:id', auth(), byIdV(), validate, deleteLead)

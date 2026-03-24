import {Router} from 'express'

import {Permission} from '../constants'
import {addPayment, deletePayment, getExpected, getIncome, getPayments} from '../controllers/payment.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addPaymentV, getIncomeV} from '../validators/payment.validator'

export const PaymentRouter = Router()

/**
 * @openapi
 * /payment/all:
 *   get:
 *     tags: [Payment]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: student
 *         required: true
 *         example: 4f2f365c-7188-47d5-bad6-ae627552b1b3
 *     responses: {}
 */
PaymentRouter.get('/all', auth(), byIdV('query', 'student'), validate, getPayments)

/**
 * @openapi
 * /payment/income:
 *   get:
 *     tags: [Payment]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         required: true
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *       - in: query
 *         name: group
 *       - in: query
 *         name: teacher
 *       - in: query
 *         name: startDate
 *         example: 2024-12-01
 *       - in: query
 *         name: endDate
 *         example: 2025-01-01
 *     responses: {}
 */
PaymentRouter.get(
  '/income',
  auth(),
  branchV(),
  getIncomeV(),
  validate,
  useBranch(),
  Admin(Permission.BUDGET),
  getIncome,
)

/**
 * @openapi
 * /payment/expected:
 *   get:
 *     tags: [Payment]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         required: true
 *         example: 0100c94d-1dbf-4d77-ac99-a0230d23b9e3
 *       - in: query
 *         name: group
 *       - in: query
 *         name: teacher
 *     responses: {}
 */
PaymentRouter.get(
  '/expected',
  auth(),
  branchV(),
  getIncomeV(),
  validate,
  useBranch(),
  Admin(Permission.BUDGET),
  getExpected,
)

/**
 * @openapi
 * /payment/add:
 *   post:
 *     tags: [Payment]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               group:
 *                 type: string
 *                 example: 624a1aa8-5504-4377-8df2-85292f9640f9
 *               student:
 *                 type: string
 *                 example: 4f2f365c-7188-47d5-bad6-ae627552b1b3
 *               amount:
 *                 type: number
 *                 example: 1500000
 *               method:
 *                 type: string
 *                 example: "UZUM"
 *               date:
 *                 type: string
 *                 example: 2024-12-05
 *               comment:
 *                 type: string
 *                 example: "Paid for last month"
 *     responses: {}
 */
PaymentRouter.post('/add', auth(), addPaymentV(), validate, addPayment)

/**
 * @openapi
 * /payment/{id}:
 *   delete:
 *     tags: [Payment]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         example: 9f5ec770-5725-46e9-a0ae-ebc256c111ee
 *     responses: {}
 */
PaymentRouter.delete('/:id', auth(), byIdV(), validate, deletePayment)

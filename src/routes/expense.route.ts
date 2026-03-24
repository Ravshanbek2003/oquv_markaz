import {Router} from 'express'

import {Permission} from '../constants'
import {addExpense, deleteExpense, editExpense, getExpense, getExpenses} from '../controllers/expense.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Admin} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addExpenseV, allExpensesV, editExpenseV} from '../validators/expense.validator'

export const ExpenseRouter = Router()

/**
 * @openapi
 * /expense/add:
 *   post:
 *     tags:
 *       - Expense
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *                 example: "Description #1"
 *               date:
 *                 type: string
 *                 example: "2024-12-09"
 *               category:
 *                 type: string
 *                 example: "624a1aa8-5504-4377-8df2-85292f9640f9"
 *               employee:
 *                 type: string
 *                 example: "624a1aa8-5504-4377-8df2-85292f9640f9"
 *               branch:
 *                 type: string
 *                 example: "624a1aa8-5504-4377-8df2-85292f9640f9"
 *               amount:
 *                 type: number
 *                 example: 1000
 *               paymentMethod:
 *                 type: string
 *                 example: "CASH"
 *     responses: {}
 */
ExpenseRouter.post(
  '/add',
  auth(),
  branchV('body'),
  addExpenseV(),
  validate,
  useBranch('body'),
  Admin(Permission.BUDGET),
  addExpense,
)

/**
 * @openapi
 * /expense/all:
 *   get:
 *     tags:
 *       - Expense
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         example: "2024-12-09"
 *       - in: query
 *         name: endDate
 *         example: "2024-12-09"
 *       - in: query
 *         name: employee
 *         description: Staff ID
 *         example: "91402f50-70fb-42f0-b79f-899549d16fe0"
 *       - in: query
 *         name: branch
 *         required: true
 *         description: Branch ID
 *         example: "0100c94d-1dbf-4d77-ac99-a0230d23b9e3"
 *     responses: {}
 */
ExpenseRouter.get(
  '/all',
  auth(),
  branchV(),
  allExpensesV(),
  validate,
  useBranch(),
  Admin(Permission.BUDGET),
  getExpenses,
)

/**
 * @openapi
 * /expense/{id}:
 *   get:
 *     tags:
 *       - Expense
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Expense ID
 *     responses: {}
 */
ExpenseRouter.get('/:id', auth(), byIdV(), validate, getExpense)

/**
 * @openapi
 * /expense/{id}:
 *   put:
 *     tags:
 *       - Expense
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Expense ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *                 example: "Description #1"
 *               date:
 *                 type: string
 *                 example: "2024-12-09"
 *               category:
 *                 type: string
 *                 example: "624a1aa8-5504-4377-8df2-85292f9640f9"
 *               paymentMethod:
 *                 type: string
 *                 example: "CASH"
 *     responses: {}
 */
ExpenseRouter.put('/:id', auth(), editExpenseV(), validate, editExpense)

/**
 * @openapi
 * /expense/{id}:
 *   delete:
 *     tags:
 *       - Expense
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Expense ID
 *     responses: {}
 */
ExpenseRouter.delete('/:id', auth(), byIdV(), validate, deleteExpense)

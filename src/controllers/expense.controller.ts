import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission} from '../constants'
import {Branch, Category, Expense, User} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getExpenses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lastMoth = new Date()
    lastMoth.setMonth(lastMoth.getMonth() - 1)
    const {
      startDate = lastMoth.toISOString().slice(0, 10),
      endDate = new Date().toISOString().slice(0, 10),
      employee = {$ne: null},
    } = req.query
    const {branch} = req.body
    const expenses = await Expense.find({branch, employee, date: {$gte: startDate, $lte: endDate}})
      .populate([
        {path: 'category', select: 'title'},
        {path: 'employee', select: 'fullName'},
        {path: 'payer', select: 'fullName'},
      ])
      .lean()
    res.status(StatusCodes.OK).json({expenses})
  } catch (error) {
    next(error)
  }
}

export const getExpense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const expense = await Expense.findById(id)
      .populate([
        {path: 'category', select: 'title'},
        {path: 'employee', select: 'fullName'},
        {path: 'payer', select: 'fullName'},
      ])
      .lean()
    if (!expense) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'expense_not_found'))
      return
    }
    checkPermissions(req.body.user, expense.branch, Permission.BUDGET)
    res.status(StatusCodes.OK).json(expense)
  } catch (error) {
    next(error)
  }
}

export const addExpense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {description, date, amount, employee, paymentMethod, category, branch} = req.body
    const employeeFound = await User.findById(employee)
    if (!employeeFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'user_not_found'))
      return
    }

    const categoryFound = await Category.findById(category)
    if (!categoryFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'category_not_found'))
      return
    }

    if (employeeFound.percent) {
      if (employeeFound.balance - amount < 0) {
        await Branch.findByIdAndUpdate(branch, {
          $inc: {balance: employeeFound.balance > 0 ? employeeFound.balance - amount : -amount},
        })
      }
      employeeFound.balance -= amount
      await employeeFound.save()
    }

    await Expense.create({
      description,
      date,
      amount,
      employee,
      paymentMethod,
      category,
      branch,
      payer: req.body.user._id,
    })
    res.status(StatusCodes.CREATED).json({
      status: {
        code: StatusCodes.CREATED,
        msg: ReasonPhrases.CREATED,
      },
      msg: ReasonPhrases.CREATED,
    })
  } catch (error) {
    next(error)
  }
}

export const editExpense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {description, date, paymentMethod, category, user} = req.body

    const expense = await Expense.findById(id)
    if (!expense) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'expense_not_found'))
      return
    }

    checkPermissions(user, expense.branch, Permission.BUDGET)

    expense.description = description || expense.description
    expense.date = date || expense.date
    expense.paymentMethod = paymentMethod || expense.paymentMethod

    if (category && category !== expense.category) {
      const categoryFound = await Category.findById(category)
      if (!categoryFound) {
        next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'category_not_found'))
        return
      }

      expense.category = category
    }

    await expense.save()
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteExpense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const expense = await Expense.findById(id)
    if (!expense) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'expense_not_found'))
      return
    }
    checkPermissions(req.body.user, expense.branch, Permission.BUDGET)
    const employee = await User.findById(expense.employee)
    if (employee?.percent) {
      employee.balance += expense.amount
      if (employee.balance < expense.amount) {
        await Branch.findByIdAndUpdate(expense.branch, {
          $inc: {balance: employee.balance > 0 ? expense.amount - employee.balance : expense.amount},
        })
      }
    }
    await expense.deleteOne()
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error) {
    next(error)
  }
}

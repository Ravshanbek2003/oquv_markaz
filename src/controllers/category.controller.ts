import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role} from '../constants'
import {Category, Expense} from '../models'
import {HttpException} from '../utils/http-exception'

const checkBudgetPermission = (req: Request) => {
  const {user} = req.body
  if (
    user.role !== Role.CEO &&
    !user.permissions.some((permission: {name: Permission}) => permission.name === Permission.BUDGET)
  ) {
    throw new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed')
  }
}

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    checkBudgetPermission(req)
    const categories = await Category.find().lean()
    res.status(StatusCodes.OK).json({categories})
  } catch (error: any) {
    next(error)
  }
}

export const getCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    checkBudgetPermission(req)
    const {id} = req.params
    const category = await Category.findById(id).lean()
    if (!category) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'category_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(category)
  } catch (error: any) {
    next(error)
  }
}

export const addCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    checkBudgetPermission(req)
    const {title} = req.body
    if (await Category.exists({title})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'category_already_exists'))
      return
    }
    await Category.create({title})
    res.status(StatusCodes.CREATED).json({
      status: {
        code: StatusCodes.CREATED,
        msg: ReasonPhrases.CREATED,
      },
      msg: ReasonPhrases.CREATED,
    })
  } catch (error: any) {
    next(error)
  }
}

export const editCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    checkBudgetPermission(req)
    const {id} = req.params
    const {title} = req.body
    const category = await Category.findById(id)
    if (!category) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'category_not_found'))
      return
    }
    category.title = title || category.title
    await category.save()
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error: any) {
    next(error)
  }
}

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    checkBudgetPermission(req)
    const {id} = req.params
    const category = await Category.findByIdAndDelete(id)
    if (!category) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'category_not_found'))
      return
    }
    if (await Expense.findOne({category: id})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'expense_already_exists'))
      return
    }
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error: any) {
    next(error)
  }
}
